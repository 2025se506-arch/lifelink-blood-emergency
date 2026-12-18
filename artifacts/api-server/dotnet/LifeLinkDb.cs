using Npgsql;
using NpgsqlTypes;

namespace LifeLink.Api;

public sealed class LifeLinkDb
{
    private static readonly bool PreferManagedPostgres =
        string.Equals(Environment.GetEnvironmentVariable("DB_PROVIDER"), "replit", StringComparison.OrdinalIgnoreCase);

    private readonly string? _connectionString =
        PreferManagedPostgres
            ? Environment.GetEnvironmentVariable("DATABASE_URL")
            : Environment.GetEnvironmentVariable("SUPABASE_DB_URL")
              ?? Environment.GetEnvironmentVariable("DATABASE_URL");
    private readonly string _provider =
        !PreferManagedPostgres && Environment.GetEnvironmentVariable("SUPABASE_DB_URL") is not null
            ? "supabase"
            : "managed-postgresql";

    public async Task<(bool Ok, string Provider)> CheckHealthAsync()
    {
        if (string.IsNullOrWhiteSpace(_connectionString)) return (false, _provider);
        try
        {
            await using var connection = await OpenAsync();
            await using var command = new NpgsqlCommand("select 1", connection);
            await command.ExecuteScalarAsync();
            return (true, _provider);
        }
        catch { return (false, _provider); }
    }

    public async Task<IReadOnlyList<DonorDto>> ListDonorsAsync(string? bloodGroup, string? city, bool? available)
    {
        const string sql = """
            select id, name, phone, email, city, province, area, blood_group, gender, age,
                   last_donation_date, preferred_contact, available_for_emergency,
                   verification_status, verification_date, eligibility_status, eligibility_reason,
                   total_donations, emergency_donations, response_rate
            from donors
            where (@bloodGroup is null or blood_group = @bloodGroup)
              and (@city is null or lower(city) = lower(@city))
              and (@available is null or available_for_emergency = @available)
            order by created_at desc
            """;
        await using var connection = await OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.Add("bloodGroup", NpgsqlDbType.Text).Value = (object?)bloodGroup ?? DBNull.Value;
        command.Parameters.Add("city", NpgsqlDbType.Text).Value = (object?)city ?? DBNull.Value;
        command.Parameters.Add("available", NpgsqlDbType.Boolean).Value = (object?)available ?? DBNull.Value;
        var results = new List<DonorDto>();
        await using var reader = await command.ExecuteReaderAsync();
        while (await reader.ReadAsync()) results.Add(ReadDonor(reader));
        return results;
    }

    public async Task<DonorDto?> GetDonorAsync(Guid id)
    {
        await using var connection = await OpenAsync();
        await using var command = new NpgsqlCommand(DonorSelect + " where id = @id", connection);
        command.Parameters.AddWithValue("id", id);
        await using var reader = await command.ExecuteReaderAsync();
        return await reader.ReadAsync() ? ReadDonor(reader) : null;
    }

    public async Task<DonorDto?> GetDonorByUserAsync(string userId)
    {
        await using var connection = await OpenAsync();
        await using var command = new NpgsqlCommand(DonorSelect + " where clerk_user_id = @userId", connection);
        command.Parameters.AddWithValue("userId", userId);
        await using var reader = await command.ExecuteReaderAsync();
        return await reader.ReadAsync() ? ReadDonor(reader, 0, false) : null;
    }

    public async Task<IReadOnlyList<BloodRequestDto>> ListRequestsAsync(string? city, string? emergencyLevel)
    {
        const string sql = """
            select id, request_code, patient_name, blood_group, units, hospital_name, city, area,
                   emergency_level, required_by, attendant_name, attendant_phone, notes, status,
                   priority_score, ai_priority, ai_priority_reason
            from blood_requests
            where (@city is null or lower(city) = lower(@city))
              and (@level is null or emergency_level = @level)
              and status in ('PENDING', 'MATCHED')
            order by created_at desc
            """;
        await using var connection = await OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.Add("city", NpgsqlDbType.Text).Value = (object?)city ?? DBNull.Value;
        command.Parameters.Add("level", NpgsqlDbType.Text).Value = (object?)emergencyLevel ?? DBNull.Value;
        var results = new List<BloodRequestDto>();
        await using var reader = await command.ExecuteReaderAsync();
        while (await reader.ReadAsync()) results.Add(ReadRequest(reader));
        return results;
    }

    public async Task<BloodRequestDto?> GetRequestAsync(Guid id)
    {
        await using var connection = await OpenAsync();
        await using var command = new NpgsqlCommand(RequestSelect + " where id = @id", connection);
        command.Parameters.AddWithValue("id", id);
        await using var reader = await command.ExecuteReaderAsync();
        return await reader.ReadAsync() ? ReadRequest(reader) : null;
    }

    public async Task<DonorDto> CreateDonorAsync(string userId, string? userEmail, DonorInput input)
    {
        const string sql = """
            insert into donors (clerk_user_id, name, phone, email, city, province, area, blood_group,
                gender, age, date_of_birth, last_donation_date, preferred_contact, available_for_emergency,
                eligibility_status, eligibility_reason)
            values (@userId, @name, @phone, @email, @city, @province, @area, @bloodGroup, @gender, @age,
                @dateOfBirth, @lastDonationDate, @preferredContact, @available, @eligibilityStatus, @eligibilityReason)
            returning id
            """;
        await using var connection = await OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.AddWithValue("userId", userId);
        command.Parameters.AddWithValue("name", input.Name.Trim());
        command.Parameters.AddWithValue("phone", input.Phone.Trim());
        command.Parameters.AddWithValue("email", (object?)input.Email ?? (object?)userEmail ?? DBNull.Value);
        command.Parameters.AddWithValue("city", input.City);
        command.Parameters.AddWithValue("province", input.Province);
        command.Parameters.AddWithValue("area", input.Area);
        command.Parameters.AddWithValue("bloodGroup", input.BloodGroup);
        command.Parameters.AddWithValue("gender", (object?)input.Gender ?? DBNull.Value);
        command.Parameters.AddWithValue("age", input.Age);
        command.Parameters.AddWithValue("dateOfBirth", (object?)ParseDate(input.DateOfBirth) ?? DBNull.Value);
        command.Parameters.AddWithValue("lastDonationDate", (object?)ParseDate(input.LastDonationDate) ?? DBNull.Value);
        command.Parameters.AddWithValue("preferredContact", input.PreferredContact);
        command.Parameters.AddWithValue("available", input.AvailableForEmergency);
        command.Parameters.AddWithValue("eligibilityStatus", input.Age is >= 18 and <= 65 ? "Possibly Eligible" : "Not Eligible");
        command.Parameters.AddWithValue("eligibilityReason", "Complete screening and let qualified blood-bank staff confirm eligibility.");
        _ = (Guid)(await command.ExecuteScalarAsync() ?? throw new InvalidOperationException("Donor was not created."));
        return await GetDonorByUserAsync(userId) ?? throw new InvalidOperationException("Created donor could not be loaded.");
    }

    public async Task<BloodRequestDto> CreateRequestAsync(string userId, string? requesterEmail, BloodRequestInput input)
    {
        var code = $"SL-BLD-{DateTime.UtcNow:yyyy}-{Random.Shared.Next(100000, 999999)}";
        const string sql = """
            insert into blood_requests (requester_clerk_user_id, requester_email, request_code, patient_name, blood_group, units,
                hospital_name, city, area, emergency_level, required_by, attendant_name, attendant_phone, notes,
                priority_score, ai_priority, ai_priority_reason)
            values (@userId, @requesterEmail, @code, @patientName, @bloodGroup, @units, @hospitalName, @city, @area, @level,
                @requiredBy, @attendantName, @attendantPhone, @notes, @priorityScore, @priority, @reason)
            returning id
            """;
        await using var connection = await OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.AddWithValue("userId", userId);
        command.Parameters.AddWithValue("requesterEmail", (object?)requesterEmail ?? DBNull.Value);
        command.Parameters.AddWithValue("code", code);
        command.Parameters.AddWithValue("patientName", input.PatientName);
        command.Parameters.AddWithValue("bloodGroup", input.BloodGroup);
        command.Parameters.AddWithValue("units", input.Units);
        command.Parameters.AddWithValue("hospitalName", input.HospitalName);
        command.Parameters.AddWithValue("city", input.City);
        command.Parameters.AddWithValue("area", input.Area);
        command.Parameters.AddWithValue("level", input.EmergencyLevel);
        command.Parameters.AddWithValue("requiredBy", input.RequiredBy);
        command.Parameters.AddWithValue("attendantName", input.AttendantName);
        command.Parameters.AddWithValue("attendantPhone", input.AttendantPhone);
        command.Parameters.AddWithValue("notes", (object?)input.Notes ?? DBNull.Value);
        command.Parameters.AddWithValue("priorityScore", input.EmergencyLevel == "CRITICAL" ? 100 : input.EmergencyLevel == "URGENT" ? 60 : 20);
        command.Parameters.AddWithValue("priority", input.EmergencyLevel);
        command.Parameters.AddWithValue("reason", "Priority follows the selected emergency level; staff should verify the situation.");
        var id = (Guid)(await command.ExecuteScalarAsync() ?? throw new InvalidOperationException("Request was not created."));
        const string alertSql = """
            insert into emergency_alerts
                (request_id, donor_id, request_code, title, message, status)
            select @requestId, d.id, @code, 'Blood request needs your help',
                   @message, 'SENT'
            from donors d
            where (
                (@bloodGroup = 'A+' and d.blood_group in ('A+', 'A-', 'O+', 'O-')) or
                (@bloodGroup = 'A-' and d.blood_group in ('A-', 'O-')) or
                (@bloodGroup = 'B+' and d.blood_group in ('B+', 'B-', 'O+', 'O-')) or
                (@bloodGroup = 'B-' and d.blood_group in ('B-', 'O-')) or
                (@bloodGroup = 'AB+' and d.blood_group in ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')) or
                (@bloodGroup = 'AB-' and d.blood_group in ('A-', 'B-', 'AB-', 'O-')) or
                (@bloodGroup = 'O+' and d.blood_group in ('O+', 'O-')) or
                (@bloodGroup = 'O-' and d.blood_group = 'O-')
              )
              and d.available_for_emergency = true
              and d.eligibility_status not ilike 'Not Eligible%'
            """;
        await using var alertCommand = new NpgsqlCommand(alertSql, connection);
        alertCommand.Parameters.AddWithValue("requestId", id);
        alertCommand.Parameters.AddWithValue("code", code);
        alertCommand.Parameters.AddWithValue("bloodGroup", input.BloodGroup);
        alertCommand.Parameters.AddWithValue("message",
            $"{input.Units} unit(s) of {input.BloodGroup} blood are needed at {input.HospitalName}. Open LifeLink to review and respond.");
        var matchCount = await alertCommand.ExecuteNonQueryAsync();
        if (matchCount > 0)
        {
            await using var matchedCommand = new NpgsqlCommand(
                "update blood_requests set status = 'MATCHED', updated_at = now() where id = @requestId",
                connection);
            matchedCommand.Parameters.AddWithValue("requestId", id);
            await matchedCommand.ExecuteNonQueryAsync();
        }

        var matches = new List<DonorDto>();
        await using (var matchesCommand = new NpgsqlCommand(
            DonorSelect + """
                 join emergency_alerts a on a.donor_id = donors.id
                 where a.request_id = @requestId
                 order by donors.verification_status desc, donors.response_rate desc, donors.created_at desc
                """,
            connection))
        {
            matchesCommand.Parameters.AddWithValue("requestId", id);
            await using var matchesReader = await matchesCommand.ExecuteReaderAsync();
            while (await matchesReader.ReadAsync()) matches.Add(ReadDonor(matchesReader));
        }

        var created = await GetRequestAsync(id) ?? throw new InvalidOperationException("Created request could not be loaded.");
        return created with { Matches = matches };
    }

    public async Task<IReadOnlyList<NotificationDto>> ListNotificationsAsync(string userId)
    {
        const string sql = """
            select id, type, title, message, link, read_at, created_at
            from app_notifications
            where clerk_user_id = @userId
            order by created_at desc
            limit 50
            """;
        await using var connection = await OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.AddWithValue("userId", userId);
        var results = new List<NotificationDto>();
        await using var reader = await command.ExecuteReaderAsync();
        while (await reader.ReadAsync())
        {
            results.Add(new NotificationDto(
                reader.GetGuid(0), reader.GetString(1), reader.GetString(2), reader.GetString(3),
                NullableString(reader, 4), reader.IsDBNull(5), reader.GetFieldValue<DateTimeOffset>(6)));
        }
        return results;
    }

    public async Task<bool> MarkNotificationReadAsync(Guid notificationId, string userId)
    {
        const string sql = """
            update app_notifications set read_at = coalesce(read_at, now()), updated_at = now()
            where id = @id and clerk_user_id = @userId
            """;
        await using var connection = await OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.AddWithValue("id", notificationId);
        command.Parameters.AddWithValue("userId", userId);
        return await command.ExecuteNonQueryAsync() > 0;
    }

    public async Task<IReadOnlyList<AlertDto>> ListAlertsAsync(string userId)
    {
        const string sql = """
            select a.id, a.request_id, a.request_code, a.title, a.message, a.status, a.created_at,
                   r.hospital_name, r.city, r.blood_group, r.units, r.emergency_level,
                   d.id, d.name, d.phone, d.email, d.city, d.province, d.area, d.blood_group, d.gender,
                   d.age, d.last_donation_date, d.preferred_contact, d.available_for_emergency,
                   d.verification_status, d.verification_date, d.eligibility_status, d.eligibility_reason,
                   d.total_donations, d.emergency_donations, d.response_rate
            from emergency_alerts a
            join donors d on d.id = a.donor_id and d.clerk_user_id = @userId
            join blood_requests r on r.id = a.request_id
            order by a.created_at desc
            """;
        await using var connection = await OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.AddWithValue("userId", userId);
        var results = new List<AlertDto>();
        await using var reader = await command.ExecuteReaderAsync();
        while (await reader.ReadAsync())
        {
            results.Add(new AlertDto(
                reader.GetGuid(0), reader.GetGuid(1), reader.GetString(2), reader.GetString(3),
                reader.GetString(4), reader.GetString(5), reader.GetFieldValue<DateTimeOffset>(6),
                reader.GetString(7), reader.GetString(8), reader.GetString(9), reader.GetInt32(10),
                reader.GetString(11), ReadDonor(reader, 12)));
        }
        return results;
    }

    public async Task<RequestResponseResult?> RespondToRequestAsync(string userId, Guid requestId, string status)
    {
        var normalizedStatus = status.Trim().ToUpperInvariant();
        if (normalizedStatus is not ("ACCEPTED" or "DECLINED"))
            throw new ArgumentException("Status must be ACCEPTED or DECLINED.");

        const string lookup = """
            select a.id, r.request_code, r.requester_clerk_user_id, r.requester_email,
                   r.attendant_name, d.id
            from emergency_alerts a
            join blood_requests r on r.id = a.request_id
            join donors d on d.id = a.donor_id
            where a.request_id = @requestId and d.clerk_user_id = @userId
              and a.status in ('SENT', 'PENDING')
              and r.status in ('PENDING', 'MATCHED')
            order by a.created_at desc
            limit 1
            for update of r, a
            """;
        await using var connection = await OpenAsync();
        await using var transaction = await connection.BeginTransactionAsync();
        await using var lookupCommand = new NpgsqlCommand(lookup, connection, transaction);
        lookupCommand.Parameters.AddWithValue("requestId", requestId);
        lookupCommand.Parameters.AddWithValue("userId", userId);
        await using var reader = await lookupCommand.ExecuteReaderAsync();
        if (!await reader.ReadAsync()) return null;
        var alertId = reader.GetGuid(0);
        var requestCode = reader.GetString(1);
        var requesterUserId = reader.IsDBNull(2) ? string.Empty : reader.GetString(2);
        var requesterEmail = NullableString(reader, 3);
        var requesterName = reader.GetString(4);
        var donorId = reader.GetGuid(5);
        await reader.DisposeAsync();

        await using var responseCommand = new NpgsqlCommand("""
            insert into donor_responses (request_id, donor_id, status)
            values (@requestId, @donorId, @status);
            update emergency_alerts set status = @status, updated_at = now() where id = @alertId;
            """, connection, transaction);
        responseCommand.Parameters.AddWithValue("requestId", requestId);
        responseCommand.Parameters.AddWithValue("donorId", donorId);
        responseCommand.Parameters.AddWithValue("status", normalizedStatus);
        responseCommand.Parameters.AddWithValue("alertId", alertId);
        await responseCommand.ExecuteNonQueryAsync();

        Guid? roomId = null;
        if (normalizedStatus == "ACCEPTED")
        {
            await using var roomCommand = new NpgsqlCommand("""
                insert into match_rooms
                    (request_id, donor_id, requester_clerk_user_id, donor_clerk_user_id, status)
                select r.id, @donorId, r.requester_clerk_user_id, @userId, 'ACTIVE'
                from blood_requests r
                where r.id = @requestId and r.status not in ('COMPLETED', 'CANCELLED')
                on conflict (request_id, donor_id)
                do update set status = 'ACTIVE', updated_at = now()
                returning id
                """, connection, transaction);
            roomCommand.Parameters.AddWithValue("requestId", requestId);
            roomCommand.Parameters.AddWithValue("donorId", donorId);
            roomCommand.Parameters.AddWithValue("userId", userId);
            roomId = (Guid?)await roomCommand.ExecuteScalarAsync();

            await using var requestStatus = new NpgsqlCommand(
                """
                update blood_requests set status = 'ACCEPTED', updated_at = now() where id = @requestId;
                update emergency_alerts set status = 'CANCELLED', updated_at = now()
                where request_id = @requestId and id <> @alertId and status in ('SENT', 'PENDING');
                """,
                connection, transaction);
            requestStatus.Parameters.AddWithValue("requestId", requestId);
            requestStatus.Parameters.AddWithValue("alertId", alertId);
            await requestStatus.ExecuteNonQueryAsync();

            if (!string.IsNullOrWhiteSpace(requesterUserId))
            {
                await CreateNotificationAsync(connection, transaction, requesterUserId, "MATCH_ACCEPTED",
                    "Your blood request was accepted",
                    $"{requesterName} has a donor match. You can now chat privately in LifeLink.",
                    roomId is null ? null : $"/match-rooms/{roomId}");
            }
            await CreateNotificationAsync(connection, transaction, userId, "MATCH_ACCEPTED",
                "You accepted a blood request",
                $"Your private chat with {requesterName} is ready. Please coordinate safely through LifeLink.",
                roomId is null ? null : $"/match-rooms/{roomId}");
        }

        await transaction.CommitAsync();
        return new RequestResponseResult(alertId, roomId, normalizedStatus, requestCode, requesterUserId,
            requesterEmail, requesterName,
            normalizedStatus == "ACCEPTED"
                ? "The private match room is ready."
                : "The request was declined.");
    }

    public async Task<DonorDto?> UpdateDonorAsync(Guid donorId, string userId, DonorUpdateInput input)
    {
        const string sql = """
            update donors set
                phone = coalesce(@phone, phone), email = coalesce(@email, email), city = coalesce(@city, city),
                province = coalesce(@province, province), area = coalesce(@area, area),
                preferred_contact = coalesce(@preferredContact, preferred_contact),
                available_for_emergency = coalesce(@available, available_for_emergency),
                last_donation_date = coalesce(@lastDonationDate, last_donation_date), updated_at = now()
            where id = @donorId and clerk_user_id = @userId
            returning id
            """;
        await using var connection = await OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.Add("phone", NpgsqlDbType.Text).Value = (object?)input.Phone ?? DBNull.Value;
        command.Parameters.Add("email", NpgsqlDbType.Text).Value = (object?)input.Email ?? DBNull.Value;
        command.Parameters.Add("city", NpgsqlDbType.Text).Value = (object?)input.City ?? DBNull.Value;
        command.Parameters.Add("province", NpgsqlDbType.Text).Value = (object?)input.Province ?? DBNull.Value;
        command.Parameters.Add("area", NpgsqlDbType.Text).Value = (object?)input.Area ?? DBNull.Value;
        command.Parameters.Add("preferredContact", NpgsqlDbType.Text).Value = (object?)input.PreferredContact ?? DBNull.Value;
        command.Parameters.Add("available", NpgsqlDbType.Boolean).Value = (object?)input.AvailableForEmergency ?? DBNull.Value;
        command.Parameters.Add("lastDonationDate", NpgsqlDbType.Date).Value = (object?)ParseDate(input.LastDonationDate) ?? DBNull.Value;
        command.Parameters.AddWithValue("donorId", donorId);
        command.Parameters.AddWithValue("userId", userId);
        var updated = await command.ExecuteScalarAsync();
        return updated is null ? null : await GetDonorByUserAsync(userId);
    }

    public async Task<DashboardDto> GetDashboardAsync(string userId)
    {
        var donor = await GetDonorByUserAsync(userId);
        var notifications = await ListNotificationsAsync(userId);
        var rooms = await ListMatchRoomsAsync(userId);
        if (donor is null)
            return new DashboardDto(null, null, Array.Empty<AlertDto>(), Array.Empty<DonationDto>(), notifications, rooms);
        const string sql = """
            select x.id, x.request_id, x.date, x.hospital_name, x.blood_group, x.units, x.status, x.emergency
            from donations x join donors d on d.id = x.donor_id
            where d.clerk_user_id = @userId order by x.date desc limit 4
            """;
        var upcoming = new List<DonationDto>();
        await using var connection = await OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.AddWithValue("userId", userId);
        await using var reader = await command.ExecuteReaderAsync();
        while (await reader.ReadAsync())
        {
            upcoming.Add(new DonationDto(
                reader.GetGuid(0), reader.GetGuid(1), reader.GetFieldValue<DateOnly>(2),
                reader.GetString(3), reader.GetString(4), reader.GetInt32(5), reader.GetString(6),
                !reader.IsDBNull(7) && reader.GetBoolean(7)));
        }
        return new DashboardDto(
            donor,
            new DashboardStatsDto(donor.TotalDonations, donor.EmergencyDonations, donor.EligibilityStatus, donor.LastDonationDate),
            (await ListAlertsAsync(userId)).Take(5).ToArray(),
            upcoming,
            notifications,
            rooms);
    }

    public async Task<AdminOverviewDto> GetAdminOverviewAsync()
    {
        await using var connection = await OpenAsync();
        static async Task<int> CountAsync(NpgsqlConnection connection, string sql)
        {
            await using var command = new NpgsqlCommand(sql, connection);
            return Convert.ToInt32(await command.ExecuteScalarAsync());
        }

        var totalDonors = await CountAsync(connection, "select count(*) from donors");
        var verifiedDonors = await CountAsync(connection, "select count(*) from donors where verification_status <> 'Unverified'");
        var activeRequests = await CountAsync(connection, "select count(*) from blood_requests where status not in ('COMPLETED', 'CANCELLED')");
        var criticalRequests = await CountAsync(connection, "select count(*) from blood_requests where emergency_level = 'CRITICAL' and status not in ('COMPLETED', 'CANCELLED')");
        var successfulMatches = await CountAsync(connection, "select count(*) from blood_requests where status in ('ACCEPTED', 'COMPLETED')");
        var pendingRequests = await CountAsync(connection, "select count(*) from blood_requests where status = 'PENDING'");
        var donationsCompleted = await CountAsync(connection, "select count(*) from donations where status = 'COMPLETED'");

        var cities = new List<AdminCityCountDto>();
        await using (var command = new NpgsqlCommand("select city, count(*) from donors group by city order by count(*) desc, city", connection))
        await using (var reader = await command.ExecuteReaderAsync())
        {
            while (await reader.ReadAsync()) cities.Add(new AdminCityCountDto(reader.GetString(0), reader.GetInt32(1)));
        }

        var groups = new List<AdminBloodGroupCountDto>();
        await using (var command = new NpgsqlCommand("select blood_group, count(*) from donors where available_for_emergency = true group by blood_group order by count(*) desc, blood_group", connection))
        await using (var reader = await command.ExecuteReaderAsync())
        {
            while (await reader.ReadAsync()) groups.Add(new AdminBloodGroupCountDto(reader.GetString(0), reader.GetInt32(1)));
        }

        return new AdminOverviewDto(totalDonors, verifiedDonors, activeRequests, criticalRequests,
            successfulMatches, pendingRequests, donationsCompleted, cities, groups,
            await ListRecentAlertsAsync(connection));
    }

    private static async Task<IReadOnlyList<AlertDto>> ListRecentAlertsAsync(NpgsqlConnection connection)
    {
        const string sql = """
            select a.id, a.request_id, a.request_code, a.title, a.message, a.status, a.created_at,
                   r.hospital_name, r.city, r.blood_group, r.units, r.emergency_level,
                   d.id, d.name, d.phone, d.email, d.city, d.province, d.area, d.blood_group, d.gender,
                   d.age, d.last_donation_date, d.preferred_contact, d.available_for_emergency,
                   d.verification_status, d.verification_date, d.eligibility_status, d.eligibility_reason,
                   d.total_donations, d.emergency_donations, d.response_rate
            from emergency_alerts a join donors d on d.id = a.donor_id
            join blood_requests r on r.id = a.request_id
            order by a.created_at desc limit 5
            """;
        var results = new List<AlertDto>();
        await using var command = new NpgsqlCommand(sql, connection);
        await using var reader = await command.ExecuteReaderAsync();
        while (await reader.ReadAsync())
        {
            results.Add(new AlertDto(
                reader.GetGuid(0), reader.GetGuid(1), reader.GetString(2), reader.GetString(3),
                reader.GetString(4), reader.GetString(5), reader.GetFieldValue<DateTimeOffset>(6),
                reader.GetString(7), reader.GetString(8), reader.GetString(9), reader.GetInt32(10),
                reader.GetString(11), ReadDonor(reader, 12)));
        }
        return results;
    }

    public async Task<DonationDto?> CompleteDonationAsync(Guid requestId, string userId)
    {
        const string lookup = """
            select r.hospital_name, r.blood_group, r.units, r.emergency_level, a.id, a.donor_id
            from blood_requests r
            join emergency_alerts a on a.request_id = r.id
            join donors d on d.id = a.donor_id
            where r.id = @requestId and d.clerk_user_id = @userId and a.status = 'ACCEPTED'
            order by a.created_at desc limit 1
            """;
        await using var connection = await OpenAsync();
        await using var lookupCommand = new NpgsqlCommand(lookup, connection);
        lookupCommand.Parameters.AddWithValue("requestId", requestId);
        lookupCommand.Parameters.AddWithValue("userId", userId);
        await using var reader = await lookupCommand.ExecuteReaderAsync();
        if (!await reader.ReadAsync()) return null;
        var hospital = reader.GetString(0);
        var bloodGroup = reader.GetString(1);
        var units = reader.GetInt32(2);
        var emergency = reader.GetString(3) == "CRITICAL";
        var alertId = reader.GetGuid(4);
        var donorId = reader.GetGuid(5);
        await reader.DisposeAsync();

        const string insert = """
            insert into donations (request_id, donor_id, date, hospital_name, blood_group, units, status, emergency)
            values (@requestId, @donorId, current_date, @hospital, @bloodGroup, @units, 'COMPLETED', @emergency)
            returning id, date
            """;
        await using var insertCommand = new NpgsqlCommand(insert, connection);
        insertCommand.Parameters.AddWithValue("requestId", requestId);
        insertCommand.Parameters.AddWithValue("donorId", donorId);
        insertCommand.Parameters.AddWithValue("hospital", hospital);
        insertCommand.Parameters.AddWithValue("bloodGroup", bloodGroup);
        insertCommand.Parameters.AddWithValue("units", units);
        insertCommand.Parameters.AddWithValue("emergency", emergency);
        await using var donationReader = await insertCommand.ExecuteReaderAsync();
        if (!await donationReader.ReadAsync()) return null;
        var donation = new DonationDto(donationReader.GetGuid(0), requestId, donationReader.GetFieldValue<DateOnly>(1),
            hospital, bloodGroup, units, "COMPLETED", emergency);
        await donationReader.DisposeAsync();

        await using var updateRequest = new NpgsqlCommand("update blood_requests set status = 'COMPLETED', updated_at = now() where id = @requestId; update emergency_alerts set status = 'COMPLETED', updated_at = now() where id = @alertId;", connection);
        updateRequest.Parameters.AddWithValue("requestId", requestId);
        updateRequest.Parameters.AddWithValue("alertId", alertId);
        await updateRequest.ExecuteNonQueryAsync();
        await using var updateDonor = new NpgsqlCommand("update donors set total_donations = total_donations + 1, emergency_donations = emergency_donations + @emergency, last_donation_date = current_date, updated_at = now() where id = @donorId;", connection);
        updateDonor.Parameters.AddWithValue("donorId", donorId);
        updateDonor.Parameters.AddWithValue("emergency", emergency ? 1 : 0);
        await updateDonor.ExecuteNonQueryAsync();
        return donation;
    }

    public async Task<IReadOnlyList<MatchRoomDto>> ListMatchRoomsAsync(string userId)
    {
        const string sql = """
            select id from match_rooms
            where status = 'ACTIVE'
              and (requester_clerk_user_id = @userId or donor_clerk_user_id = @userId)
            order by created_at desc
            """;
        await using var connection = await OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.AddWithValue("userId", userId);
        var ids = new List<Guid>();
        await using var reader = await command.ExecuteReaderAsync();
        while (await reader.ReadAsync()) ids.Add(reader.GetGuid(0));
        var rooms = new List<MatchRoomDto>();
        foreach (var id in ids)
        {
            var context = await LoadRoomAsync(id, userId);
            if (context is not null) rooms.Add(await BuildRoomDtoAsync(context, userId));
        }
        return rooms;
    }

    public async Task<MatchRoomDetailDto?> GetMatchRoomAsync(Guid roomId, string userId)
    {
        var context = await LoadRoomAsync(roomId, userId);
        if (context is null) return null;
        await ExpireLocationsAsync(roomId);
        var baseRoom = await BuildRoomDtoAsync(context, userId);
        return new MatchRoomDetailDto(
            baseRoom.Id, baseRoom.RequestId, baseRoom.RequestCode, baseRoom.PatientName, baseRoom.BloodGroup,
            baseRoom.Units, baseRoom.HospitalName, baseRoom.City, baseRoom.Area, baseRoom.EmergencyLevel,
            baseRoom.RequiredBy, baseRoom.Status, baseRoom.Role, baseRoom.Counterpart, baseRoom.LastMessageAt,
            baseRoom.CreatedAt, await ListMessagesAsync(context), await ListContactsAsync(context), await ListLocationsAsync(context));
    }

    public async Task<MessageDeliveryResult?> AddMessageAsync(Guid roomId, string userId, string body)
    {
        var context = await LoadRoomAsync(roomId, userId);
        if (context is null) return null;
        const string sql = """
            insert into match_messages (room_id, sender_clerk_user_id, body)
            values (@roomId, @userId, @body)
            returning id, sent_at
            """;
        await using var connection = await OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.AddWithValue("roomId", roomId);
        command.Parameters.AddWithValue("userId", userId);
        command.Parameters.AddWithValue("body", body.Trim());
        await using var reader = await command.ExecuteReaderAsync();
        if (!await reader.ReadAsync()) return null;
        var message = new MatchMessageDto(reader.GetGuid(0), roomId, RoleFor(context, userId), body.Trim(), reader.GetFieldValue<DateTimeOffset>(1));
        await reader.DisposeAsync();

        var recipientUserId = userId == context.DonorUserId ? context.RequesterUserId : context.DonorUserId;
        var recipientEmail = userId == context.DonorUserId ? context.RequesterEmail : context.DonorEmail;
        var senderLabel = RoleFor(context, userId) == "DONOR" ? "your donor match" : "the requester";
        await using var notificationConnection = await OpenAsync();
        await CreateNotificationAsync(notificationConnection, null, recipientUserId, "NEW_MESSAGE",
            $"New message from {senderLabel}",
            $"You received a new message in your LifeLink blood match chat: “{body.Trim()}”",
            $"/match-rooms/{roomId}");
        return new MessageDeliveryResult(message, recipientUserId, recipientEmail,
            $"New message from {senderLabel}",
            $"You received a new message in your LifeLink blood match chat: “{body.Trim()}”");
    }

    public async Task<MatchContactShareDto?> ShareContactAsync(Guid roomId, string userId, string type)
    {
        var context = await LoadRoomAsync(roomId, userId);
        if (context is null) return null;
        var normalizedType = type.Trim().ToUpperInvariant();
        if (normalizedType is not ("PHONE" or "WHATSAPP")) throw new ArgumentException("Contact type must be PHONE or WHATSAPP.");
        var value = RoleFor(context, userId) == "DONOR" ? context.DonorPhone : context.AttendantPhone;
        const string sql = """
            insert into match_contact_shares (room_id, shared_by_clerk_user_id, contact_type, contact_value)
            values (@roomId, @userId, @type, @value)
            returning id, created_at
            """;
        await using var connection = await OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.AddWithValue("roomId", roomId);
        command.Parameters.AddWithValue("userId", userId);
        command.Parameters.AddWithValue("type", normalizedType);
        command.Parameters.AddWithValue("value", value);
        await using var reader = await command.ExecuteReaderAsync();
        if (!await reader.ReadAsync()) return null;
        return new MatchContactShareDto(reader.GetGuid(0), normalizedType, value, RoleFor(context, userId), reader.GetFieldValue<DateTimeOffset>(1));
    }

    public async Task<bool> RevokeContactAsync(Guid roomId, Guid shareId, string userId)
    {
        if (await LoadRoomAsync(roomId, userId) is null) return false;
        const string sql = """
            update match_contact_shares set revoked_at = now(), updated_at = now()
            where id = @shareId and room_id = @roomId and revoked_at is null
            """;
        await using var connection = await OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.AddWithValue("shareId", shareId);
        command.Parameters.AddWithValue("roomId", roomId);
        return await command.ExecuteNonQueryAsync() > 0;
    }

    public async Task<MatchLocationShareDto?> ShareLocationAsync(Guid roomId, string userId, MatchLocationInput input)
    {
        var context = await LoadRoomAsync(roomId, userId);
        if (context is null) return null;
        const string sql = """
            insert into match_location_shares
                (room_id, shared_by_clerk_user_id, latitude, longitude, accuracy, expires_at, revoked_at, updated_at)
            values (@roomId, @userId, @latitude, @longitude, @accuracy, now() + (@minutes * interval '1 minute'), null, now())
            on conflict (room_id, shared_by_clerk_user_id)
            do update set latitude = excluded.latitude, longitude = excluded.longitude, accuracy = excluded.accuracy,
                          expires_at = excluded.expires_at, revoked_at = null, updated_at = now()
            returning id, latitude, longitude, accuracy, expires_at, updated_at
            """;
        await using var connection = await OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.AddWithValue("roomId", roomId);
        command.Parameters.AddWithValue("userId", userId);
        command.Parameters.AddWithValue("latitude", input.Latitude);
        command.Parameters.AddWithValue("longitude", input.Longitude);
        command.Parameters.AddWithValue("accuracy", (object?)input.Accuracy ?? DBNull.Value);
        command.Parameters.AddWithValue("minutes", input.ExpiresInMinutes);
        await using var reader = await command.ExecuteReaderAsync();
        if (!await reader.ReadAsync()) return null;
        return new MatchLocationShareDto(reader.GetGuid(0), reader.GetDouble(1), reader.GetDouble(2),
            reader.IsDBNull(3) ? null : reader.GetDouble(3), reader.GetFieldValue<DateTimeOffset>(4),
            RoleFor(context, userId), reader.GetFieldValue<DateTimeOffset>(5));
    }

    public async Task<bool> StopLocationAsync(Guid roomId, string userId)
    {
        if (await LoadRoomAsync(roomId, userId) is null) return false;
        const string sql = """
            update match_location_shares set revoked_at = now(), updated_at = now()
            where room_id = @roomId and shared_by_clerk_user_id = @userId and revoked_at is null
            """;
        await using var connection = await OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.AddWithValue("roomId", roomId);
        command.Parameters.AddWithValue("userId", userId);
        await command.ExecuteNonQueryAsync();
        return true;
    }

    public async Task<IReadOnlyList<MatchMessageDto>> ListMatchMessagesAsync(Guid roomId, string userId)
    {
        var context = await LoadRoomAsync(roomId, userId);
        return context is null ? Array.Empty<MatchMessageDto>() : await ListMessagesAsync(context);
    }

    private sealed record RoomContext(
        Guid Id, Guid RequestId, Guid DonorId, string RequesterUserId, string DonorUserId, string Status,
        DateTimeOffset CreatedAt, string RequestCode, string PatientName, string BloodGroup, int Units,
        string HospitalName, string City, string Area, string EmergencyLevel, DateTimeOffset RequiredBy,
        string? RequesterEmail, string AttendantName, string AttendantPhone, string DonorName, string DonorCity,
        string DonorPhone, string? DonorEmail);

    private async Task<RoomContext?> LoadRoomAsync(Guid roomId, string userId)
    {
        const string sql = """
            select mr.id, mr.request_id, mr.donor_id, mr.requester_clerk_user_id, mr.donor_clerk_user_id,
                   mr.status, mr.created_at, r.request_code, r.patient_name, r.blood_group, r.units,
                   r.hospital_name, r.city, r.area, r.emergency_level, r.required_by, r.requester_email,
                   r.attendant_name, r.attendant_phone, d.name, d.city, d.phone, d.email
            from match_rooms mr
            join blood_requests r on r.id = mr.request_id
            join donors d on d.id = mr.donor_id
            where mr.id = @roomId
              and (mr.requester_clerk_user_id = @userId or mr.donor_clerk_user_id = @userId)
            limit 1
            """;
        await using var connection = await OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.AddWithValue("roomId", roomId);
        command.Parameters.AddWithValue("userId", userId);
        await using var reader = await command.ExecuteReaderAsync();
        return await reader.ReadAsync()
            ? new RoomContext(reader.GetGuid(0), reader.GetGuid(1), reader.GetGuid(2), reader.GetString(3),
                reader.GetString(4), reader.GetString(5), reader.GetFieldValue<DateTimeOffset>(6), reader.GetString(7),
                 reader.GetString(8), reader.GetString(9), reader.GetInt32(10), reader.GetString(11), reader.GetString(12),
                 reader.GetString(13), reader.GetString(14), reader.GetFieldValue<DateTimeOffset>(15),
                 NullableString(reader, 16), reader.GetString(17), reader.GetString(18), reader.GetString(19),
                 reader.GetString(20), reader.GetString(21), NullableString(reader, 22))
            : null;
    }

    private async Task<MatchRoomDto> BuildRoomDtoAsync(RoomContext context, string userId)
    {
        const string sql = "select max(sent_at) from match_messages where room_id = @roomId";
        await using var connection = await OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.AddWithValue("roomId", context.Id);
        var value = await command.ExecuteScalarAsync();
        DateTimeOffset? lastMessage = null;
        if (value is DateTimeOffset date) lastMessage = date;
        else if (value is DateTime dateTime) lastMessage = new DateTimeOffset(DateTime.SpecifyKind(dateTime, DateTimeKind.Utc));
        var role = RoleFor(context, userId);
        var counterpart = role == "REQUESTER"
            ? new MatchRoomCounterpartDto(context.DonorName, "DONOR", context.DonorCity)
            : new MatchRoomCounterpartDto(context.AttendantName, "REQUESTER", context.City);
        return new MatchRoomDto(context.Id, context.RequestId, context.RequestCode, context.PatientName, context.BloodGroup,
            context.Units, context.HospitalName, context.City, context.Area, context.EmergencyLevel, context.RequiredBy,
            context.Status, role, counterpart, lastMessage, context.CreatedAt);
    }

    private async Task<IReadOnlyList<MatchMessageDto>> ListMessagesAsync(RoomContext context)
    {
        const string sql = """
            select id, sender_clerk_user_id, body, sent_at from match_messages
            where room_id = @roomId order by sent_at asc limit 200
            """;
        await using var connection = await OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.AddWithValue("roomId", context.Id);
        var results = new List<MatchMessageDto>();
        await using var reader = await command.ExecuteReaderAsync();
        while (await reader.ReadAsync())
        {
            var sender = reader.GetString(1);
            results.Add(new MatchMessageDto(reader.GetGuid(0), context.Id, sender == context.DonorUserId ? "DONOR" : "REQUESTER",
                reader.GetString(2), reader.GetFieldValue<DateTimeOffset>(3)));
        }
        return results;
    }

    private async Task<IReadOnlyList<MatchContactShareDto>> ListContactsAsync(RoomContext context)
    {
        const string sql = """
            select id, contact_type, contact_value, shared_by_clerk_user_id, created_at
            from match_contact_shares where room_id = @roomId and revoked_at is null order by created_at asc
            """;
        await using var connection = await OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.AddWithValue("roomId", context.Id);
        var results = new List<MatchContactShareDto>();
        await using var reader = await command.ExecuteReaderAsync();
        while (await reader.ReadAsync())
        {
            results.Add(new MatchContactShareDto(reader.GetGuid(0), reader.GetString(1), reader.GetString(2),
                reader.GetString(3) == context.DonorUserId ? "DONOR" : "REQUESTER", reader.GetFieldValue<DateTimeOffset>(4)));
        }
        return results;
    }

    private async Task<IReadOnlyList<MatchLocationShareDto>> ListLocationsAsync(RoomContext context)
    {
        const string sql = """
            select id, latitude, longitude, accuracy, expires_at, shared_by_clerk_user_id, updated_at
            from match_location_shares
            where room_id = @roomId and revoked_at is null and expires_at > now()
            order by updated_at asc
            """;
        await using var connection = await OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.AddWithValue("roomId", context.Id);
        var results = new List<MatchLocationShareDto>();
        await using var reader = await command.ExecuteReaderAsync();
        while (await reader.ReadAsync())
        {
            results.Add(new MatchLocationShareDto(reader.GetGuid(0), reader.GetDouble(1), reader.GetDouble(2),
                reader.IsDBNull(3) ? null : reader.GetDouble(3), reader.GetFieldValue<DateTimeOffset>(4),
                reader.GetString(5) == context.DonorUserId ? "DONOR" : "REQUESTER", reader.GetFieldValue<DateTimeOffset>(6)));
        }
        return results;
    }

    private async Task ExpireLocationsAsync(Guid roomId)
    {
        const string sql = """
            update match_location_shares set revoked_at = now(), updated_at = now()
            where room_id = @roomId and revoked_at is null and expires_at <= now()
            """;
        await using var connection = await OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.AddWithValue("roomId", roomId);
        await command.ExecuteNonQueryAsync();
    }

    private static async Task<Guid> CreateNotificationAsync(
        NpgsqlConnection connection, NpgsqlTransaction? transaction, string userId,
        string type, string title, string message, string? link)
    {
        const string sql = """
            insert into app_notifications (clerk_user_id, type, title, message, link)
            values (@userId, @type, @title, @message, @link)
            returning id
            """;
        await using var command = new NpgsqlCommand(sql, connection, transaction);
        command.Parameters.AddWithValue("userId", userId);
        command.Parameters.AddWithValue("type", type);
        command.Parameters.AddWithValue("title", title);
        command.Parameters.AddWithValue("message", message);
        command.Parameters.Add("link", NpgsqlDbType.Text).Value = (object?)link ?? DBNull.Value;
        return (Guid)(await command.ExecuteScalarAsync()
            ?? throw new InvalidOperationException("Notification was not created."));
    }

    public async Task<IReadOnlyList<HospitalDto>> ListHospitalsAsync(string? city, string? kind)
    {
        const string sql = """
            select id, name, kind, city, area, address, phone, emergency_phone, maps_query, services,
                   beds_available, oxygen_available, availability_updated_at, verified
            from hospitals
            where (@city is null or lower(city) = lower(@city))
              and (@kind is null or kind = @kind)
            order by verified desc, name asc
            """;
        await using var connection = await OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.Add("city", NpgsqlDbType.Text).Value = (object?)city ?? DBNull.Value;
        command.Parameters.Add("kind", NpgsqlDbType.Text).Value = (object?)kind ?? DBNull.Value;
        var results = new List<HospitalDto>();
        await using var reader = await command.ExecuteReaderAsync();
        while (await reader.ReadAsync()) results.Add(ReadHospital(reader));
        return results;
    }

    public async Task<int> SeedHospitalsAsync()
    {
        var seeds = new[]
        {
            ("Indus Hospital & Health Network", "HOSPITAL", "Karachi", "Korangi",
                "Plot C-76, Sector 31/5, Opposite Crossing, Karachi", "+92 21 111 111 880",
                "+92 21 111 111 880", "Indus Hospital Karachi, Korangi, Pakistan",
                "Emergency, Blood bank, ICU", 12, true),
            ("Shifa International Hospital", "HOSPITAL", "Islamabad", "H-8/4",
                "Pitras Bukhari Road, H-8/4, Islamabad", "+92 51 846 4646",
                "+92 51 846 4646", "Shifa International Hospital Islamabad",
                "Emergency, Blood bank, ICU", 8, true),
            ("Lahore General Hospital", "HOSPITAL", "Lahore", "Ferozepur Road",
                "Ferozepur Road, Lahore", "+92 42 992 64092",
                "+92 42 992 64092", "Lahore General Hospital Ferozepur Road",
                "Emergency, Blood bank, Oxygen", 5, true),
        };

        const string sql = """
            insert into hospitals
                (name, kind, city, area, address, phone, emergency_phone, maps_query,
                 services, beds_available, oxygen_available, availability_updated_at, verified)
            select @name, @kind, @city, @area, @address, @phone, @emergencyPhone, @mapsQuery,
                   @services, @beds, @oxygen, now(), true
            where not exists (select 1 from hospitals where name = @name)
            """;
        await using var connection = await OpenAsync();
        await using var transaction = await connection.BeginTransactionAsync();
        var inserted = 0;
        foreach (var seed in seeds)
        {
            await using var command = new NpgsqlCommand(sql, connection, transaction);
            command.Parameters.AddWithValue("name", seed.Item1);
            command.Parameters.AddWithValue("kind", seed.Item2);
            command.Parameters.AddWithValue("city", seed.Item3);
            command.Parameters.AddWithValue("area", seed.Item4);
            command.Parameters.AddWithValue("address", seed.Item5);
            command.Parameters.AddWithValue("phone", seed.Item6);
            command.Parameters.AddWithValue("emergencyPhone", seed.Item7);
            command.Parameters.AddWithValue("mapsQuery", seed.Item8);
            command.Parameters.AddWithValue("services", seed.Item9);
            command.Parameters.AddWithValue("beds", seed.Item10);
            command.Parameters.AddWithValue("oxygen", seed.Item11);
            inserted += await command.ExecuteNonQueryAsync();
        }
        await transaction.CommitAsync();
        return inserted;
    }

    public async Task<HospitalDto?> UpdateHospitalAvailabilityAsync(Guid hospitalId, HospitalAvailabilityInput input)
    {
        const string sql = """
            update hospitals set beds_available = @beds, oxygen_available = @oxygen,
                availability_updated_at = now(), updated_at = now()
            where id = @id
            returning id, name, kind, city, area, address, phone, emergency_phone, maps_query, services,
                      beds_available, oxygen_available, availability_updated_at, verified
            """;
        await using var connection = await OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.Add("beds", NpgsqlDbType.Integer).Value = (object?)input.BedsAvailable ?? DBNull.Value;
        command.Parameters.Add("oxygen", NpgsqlDbType.Boolean).Value = (object?)input.OxygenAvailable ?? DBNull.Value;
        command.Parameters.AddWithValue("id", hospitalId);
        await using var reader = await command.ExecuteReaderAsync();
        return await reader.ReadAsync() ? ReadHospital(reader) : null;
    }

    public async Task<IReadOnlyList<MedicineReminderDto>> ListMedicineRemindersAsync(string userId)
    {
        const string sql = """
            select id, name, dosage, frequency, schedule_time, notes, active, last_taken_at, taken_count,
                   (select count(*) from medicine_logs ml
                    where ml.reminder_id = medicine_reminders.id and ml.status = 'TAKEN'
                      and ml.taken_at::date = now()::date) as taken_today
            from medicine_reminders where owner_clerk_user_id = @userId
            order by active desc, schedule_time asc, name asc
            """;
        await using var connection = await OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.AddWithValue("userId", userId);
        var results = new List<MedicineReminderDto>();
        await using var reader = await command.ExecuteReaderAsync();
        while (await reader.ReadAsync()) results.Add(ReadMedicine(reader));
        return results;
    }

    public async Task<MedicineReminderDto> AddMedicineReminderAsync(string userId, MedicineReminderInput input)
    {
        const string sql = """
            insert into medicine_reminders
                (owner_clerk_user_id, name, dosage, frequency, schedule_time, notes)
            values (@userId, @name, @dosage, @frequency, @time, @notes)
            returning id, name, dosage, frequency, schedule_time, notes, active, last_taken_at, taken_count, 0
            """;
        await using var connection = await OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.AddWithValue("userId", userId);
        command.Parameters.AddWithValue("name", input.Name.Trim());
        command.Parameters.AddWithValue("dosage", input.Dosage.Trim());
        command.Parameters.AddWithValue("frequency", input.Frequency.Trim());
        command.Parameters.AddWithValue("time", input.ScheduleTime.Trim());
        command.Parameters.AddWithValue("notes", (object?)input.Notes?.Trim() ?? DBNull.Value);
        await using var reader = await command.ExecuteReaderAsync();
        if (!await reader.ReadAsync()) throw new InvalidOperationException("Medicine reminder was not created.");
        return ReadMedicine(reader);
    }

    public async Task<MedicineReminderDto?> UpdateMedicineReminderAsync(
        Guid reminderId, string userId, MedicineReminderUpdateInput input)
    {
        const string sql = """
            update medicine_reminders set
                name = coalesce(@name, name), dosage = coalesce(@dosage, dosage),
                frequency = coalesce(@frequency, frequency), schedule_time = coalesce(@time, schedule_time),
                notes = coalesce(@notes, notes), active = coalesce(@active, active), updated_at = now()
            where id = @id and owner_clerk_user_id = @userId
            returning id, name, dosage, frequency, schedule_time, notes, active, last_taken_at, taken_count,
                (select count(*) from medicine_logs ml
                 where ml.reminder_id = medicine_reminders.id and ml.status = 'TAKEN'
                   and ml.taken_at::date = now()::date)
            """;
        await using var connection = await OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.Add("name", NpgsqlDbType.Text).Value = (object?)input.Name?.Trim() ?? DBNull.Value;
        command.Parameters.Add("dosage", NpgsqlDbType.Text).Value = (object?)input.Dosage?.Trim() ?? DBNull.Value;
        command.Parameters.Add("frequency", NpgsqlDbType.Text).Value = (object?)input.Frequency?.Trim() ?? DBNull.Value;
        command.Parameters.Add("time", NpgsqlDbType.Text).Value = (object?)input.ScheduleTime?.Trim() ?? DBNull.Value;
        command.Parameters.Add("notes", NpgsqlDbType.Text).Value = (object?)input.Notes?.Trim() ?? DBNull.Value;
        command.Parameters.Add("active", NpgsqlDbType.Boolean).Value = (object?)input.Active ?? DBNull.Value;
        command.Parameters.AddWithValue("id", reminderId);
        command.Parameters.AddWithValue("userId", userId);
        await using var reader = await command.ExecuteReaderAsync();
        return await reader.ReadAsync() ? ReadMedicine(reader) : null;
    }

    public async Task<MedicineReminderDto?> MarkMedicineTakenAsync(Guid reminderId, string userId)
    {
        await using var connection = await OpenAsync();
        await using var transaction = await connection.BeginTransactionAsync();
        const string update = """
            update medicine_reminders set last_taken_at = now(), taken_count = taken_count + 1, updated_at = now()
            where id = @id and owner_clerk_user_id = @userId
            returning id, name, dosage, frequency, schedule_time, notes, active, last_taken_at, taken_count,
                (select count(*) from medicine_logs ml
                 where ml.reminder_id = medicine_reminders.id and ml.status = 'TAKEN'
                   and ml.taken_at::date = now()::date) + 1
            """;
        await using var command = new NpgsqlCommand(update, connection, transaction);
        command.Parameters.AddWithValue("id", reminderId);
        command.Parameters.AddWithValue("userId", userId);
        await using var reader = await command.ExecuteReaderAsync();
        if (!await reader.ReadAsync()) return null;
        var result = ReadMedicine(reader);
        await reader.DisposeAsync();
        await using var log = new NpgsqlCommand(
            "insert into medicine_logs (reminder_id, owner_clerk_user_id, status) values (@id, @userId, 'TAKEN')",
            connection, transaction);
        log.Parameters.AddWithValue("id", reminderId);
        log.Parameters.AddWithValue("userId", userId);
        await log.ExecuteNonQueryAsync();
        await transaction.CommitAsync();
        return result;
    }

    public async Task<bool> DeleteMedicineReminderAsync(Guid reminderId, string userId)
    {
        await using var connection = await OpenAsync();
        await using var transaction = await connection.BeginTransactionAsync();
        await using var delLogs = new NpgsqlCommand(
            "delete from medicine_logs where reminder_id = @id and owner_clerk_user_id = @userId",
            connection, transaction);
        delLogs.Parameters.AddWithValue("id", reminderId);
        delLogs.Parameters.AddWithValue("userId", userId);
        await delLogs.ExecuteNonQueryAsync();
        await using var delReminder = new NpgsqlCommand(
            "delete from medicine_reminders where id = @id and owner_clerk_user_id = @userId",
            connection, transaction);
        delReminder.Parameters.AddWithValue("id", reminderId);
        delReminder.Parameters.AddWithValue("userId", userId);
        var rows = await delReminder.ExecuteNonQueryAsync();
        await transaction.CommitAsync();
        return rows > 0;
    }

    public async Task<int> MarkMedicineMissedAsync(Guid reminderId, string userId)
    {
        const string lookup = "select name from medicine_reminders where id = @id and owner_clerk_user_id = @userId";
        await using var connection = await OpenAsync();
        await using var lookupCommand = new NpgsqlCommand(lookup, connection);
        lookupCommand.Parameters.AddWithValue("id", reminderId);
        lookupCommand.Parameters.AddWithValue("userId", userId);
        var name = await lookupCommand.ExecuteScalarAsync() as string;
        if (name is null) return 0;
        const string insert = """
            insert into family_alerts (owner_clerk_user_id, family_member_id, type, title, message)
            select @userId, id, 'MISSED_MEDICINE', 'Medicine reminder missed',
                   @message from family_members
            where owner_clerk_user_id = @userId and alerts_enabled = true and status <> 'REMOVED'
            """;
        await using var command = new NpgsqlCommand(insert, connection);
        command.Parameters.AddWithValue("userId", userId);
        command.Parameters.AddWithValue("message", $"Please check in: {name} was marked as missed.");
        return await command.ExecuteNonQueryAsync();
    }

    public async Task<IReadOnlyList<FamilyMemberDto>> ListFamilyMembersAsync(string userId)
    {
        const string sql = """
            select id, name, relation, phone, email, status, alerts_enabled, location_allowed
            from family_members where owner_clerk_user_id = @userId and status <> 'REMOVED'
            order by created_at asc
            """;
        await using var connection = await OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.AddWithValue("userId", userId);
        var results = new List<FamilyMemberDto>();
        await using var reader = await command.ExecuteReaderAsync();
        while (await reader.ReadAsync()) results.Add(ReadFamilyMember(reader));
        return results;
    }

    public async Task<FamilyMemberDto> AddFamilyMemberAsync(string userId, FamilyMemberInput input)
    {
        const string sql = """
            insert into family_members (owner_clerk_user_id, name, relation, phone, email, alerts_enabled, location_allowed)
            values (@userId, @name, @relation, @phone, @email, @alerts, @location)
            returning id, name, relation, phone, email, status, alerts_enabled, location_allowed
            """;
        await using var connection = await OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.AddWithValue("userId", userId);
        command.Parameters.AddWithValue("name", input.Name.Trim());
        command.Parameters.AddWithValue("relation", input.Relation.Trim());
        command.Parameters.AddWithValue("phone", (object?)input.Phone?.Trim() ?? DBNull.Value);
        command.Parameters.AddWithValue("email", (object?)input.Email?.Trim() ?? DBNull.Value);
        command.Parameters.AddWithValue("alerts", input.AlertsEnabled);
        command.Parameters.AddWithValue("location", input.LocationAllowed);
        await using var reader = await command.ExecuteReaderAsync();
        if (!await reader.ReadAsync()) throw new InvalidOperationException("Family member was not created.");
        return ReadFamilyMember(reader);
    }

    public async Task<FamilyMemberDto?> UpdateFamilyMemberAsync(
        Guid memberId, string userId, FamilyMemberUpdateInput input)
    {
        const string sql = """
            update family_members set
                alerts_enabled = coalesce(@alerts, alerts_enabled),
                location_allowed = coalesce(@location, location_allowed),
                updated_at = now()
            where id = @id and owner_clerk_user_id = @userId and status <> 'REMOVED'
            returning id, name, relation, phone, email, status, alerts_enabled, location_allowed
            """;
        await using var connection = await OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.Add("alerts", NpgsqlDbType.Boolean).Value = (object?)input.AlertsEnabled ?? DBNull.Value;
        command.Parameters.Add("location", NpgsqlDbType.Boolean).Value = (object?)input.LocationAllowed ?? DBNull.Value;
        command.Parameters.AddWithValue("id", memberId);
        command.Parameters.AddWithValue("userId", userId);
        await using var reader = await command.ExecuteReaderAsync();
        return await reader.ReadAsync() ? ReadFamilyMember(reader) : null;
    }

    public async Task<IReadOnlyList<FamilyAlertDto>> ListFamilyAlertsAsync(string userId)
    {
        const string sql = """
            select id, family_member_id, type, title, message, status, created_at
            from family_alerts where owner_clerk_user_id = @userId
            order by created_at desc limit 30
            """;
        await using var connection = await OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.AddWithValue("userId", userId);
        var results = new List<FamilyAlertDto>();
        await using var reader = await command.ExecuteReaderAsync();
        while (await reader.ReadAsync()) results.Add(ReadFamilyAlert(reader));
        return results;
    }

    public async Task<FamilyActionResult> TriggerSosAsync(string userId, SosInput input)
    {
        const string sql = """
            insert into sos_events (owner_clerk_user_id, latitude, longitude, location_shared, status)
            values (@userId, @latitude, @longitude, @shared, 'TRIGGERED')
            returning id
            """;
        await using var connection = await OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.AddWithValue("userId", userId);
        command.Parameters.Add("latitude", NpgsqlDbType.Real).Value = (object?)input.Latitude ?? DBNull.Value;
        command.Parameters.Add("longitude", NpgsqlDbType.Real).Value = (object?)input.Longitude ?? DBNull.Value;
        command.Parameters.AddWithValue("shared", input.ShareLocation && input.Latitude.HasValue && input.Longitude.HasValue);
        var id = (Guid)(await command.ExecuteScalarAsync() ?? throw new InvalidOperationException("SOS was not created."));
        var recipients = await CreateFamilyAlertAsync(connection, userId, null, "SOS", "Emergency SOS triggered",
            input.ShareLocation ? "An emergency SOS was triggered with the current location shared." : "An emergency SOS was triggered. Location was not shared.");
        return new FamilyActionResult(id, "TRIGGERED", input.ShareLocation && input.Latitude.HasValue && input.Longitude.HasValue, recipients);
    }

    public async Task<FamilyActionResult> StartFamilyCallAsync(string userId, FamilyCallInput input)
    {
        const string sql = """
            insert into sos_events (owner_clerk_user_id, latitude, longitude, location_shared, status, group_call_started_at)
            values (@userId, @latitude, @longitude, @shared, 'GROUP_CALL_REQUESTED', now())
            returning id
            """;
        await using var connection = await OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.AddWithValue("userId", userId);
        command.Parameters.Add("latitude", NpgsqlDbType.Real).Value = (object?)input.Latitude ?? DBNull.Value;
        command.Parameters.Add("longitude", NpgsqlDbType.Real).Value = (object?)input.Longitude ?? DBNull.Value;
        var shared = input.ShareLocation && input.Latitude.HasValue && input.Longitude.HasValue;
        command.Parameters.AddWithValue("shared", shared);
        var id = (Guid)(await command.ExecuteScalarAsync() ?? throw new InvalidOperationException("Family call was not created."));
        var recipients = await CreateFamilyAlertAsync(connection, userId, null, "GROUP_CALL", "Family emergency call requested",
            shared ? "A group call was requested with temporary location sharing." : "A group call was requested without location sharing.");
        return new FamilyActionResult(id, "GROUP_CALL_REQUESTED", shared, recipients);
    }

    private static async Task<int> CreateFamilyAlertAsync(
        NpgsqlConnection connection, string userId, Guid? familyMemberId, string type, string title, string message)
    {
        const string sql = """
            insert into family_alerts (owner_clerk_user_id, family_member_id, type, title, message)
            select @userId, coalesce(@memberId, id), @type, @title, @message
            from family_members
            where owner_clerk_user_id = @userId and alerts_enabled = true and status <> 'REMOVED'
            """;
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.AddWithValue("userId", userId);
        command.Parameters.Add("memberId", NpgsqlDbType.Uuid).Value = (object?)familyMemberId ?? DBNull.Value;
        command.Parameters.AddWithValue("type", type);
        command.Parameters.AddWithValue("title", title);
        command.Parameters.AddWithValue("message", message);
        return await command.ExecuteNonQueryAsync();
    }

    private static string RoleFor(RoomContext context, string userId)
        => context.DonorUserId == userId ? "DONOR" : "REQUESTER";

    private async Task<NpgsqlConnection> OpenAsync()
    {
        if (string.IsNullOrWhiteSpace(_connectionString))
            throw new InvalidOperationException("SUPABASE_DB_URL or DATABASE_URL is required.");
        var connection = new NpgsqlConnection(ToNpgsqlConnectionString(_connectionString, _provider == "supabase"));
        await connection.OpenAsync();
        return connection;
    }

    private static string ToNpgsqlConnectionString(string raw, bool requireSsl = true)
    {
        if (!raw.StartsWith("postgres://", StringComparison.OrdinalIgnoreCase)
            && !raw.StartsWith("postgresql://", StringComparison.OrdinalIgnoreCase))
            return raw;

        var schemeEnd = raw.IndexOf("://", StringComparison.Ordinal);
        var authorityStart = schemeEnd + 3;
        var pathStart = raw.IndexOf('/', authorityStart);
        var authority = pathStart >= 0 ? raw[authorityStart..pathStart] : raw[authorityStart..];
        var at = authority.LastIndexOf('@');
        var userInfo = at >= 0 ? authority[..at] : string.Empty;
        var hostPort = at >= 0 ? authority[(at + 1)..] : authority;
        var queryStart = hostPort.IndexOf('?');
        if (queryStart >= 0) hostPort = hostPort[..queryStart];
        var host = hostPort;
        var port = 5432;
        if (hostPort.StartsWith('['))
        {
            var closingBracket = hostPort.IndexOf(']');
            if (closingBracket > 0)
            {
                host = hostPort[1..closingBracket];
                if (hostPort.Length > closingBracket + 2)
                    int.TryParse(hostPort[(closingBracket + 2)..], out port);
            }
        }

        else
        {
            var colon = hostPort.LastIndexOf(':');
            if (colon > 0 && int.TryParse(hostPort[(colon + 1)..], out var parsedPort))
            {
                host = hostPort[..colon];
                port = parsedPort;
            }
        }
        var database = pathStart >= 0 ? raw[(pathStart + 1)..] : "postgres";
        var query = string.Empty;
        var databaseQuery = database.IndexOf('?');
        if (databaseQuery >= 0)
        {
            query = database[(databaseQuery + 1)..];
            database = database[..databaseQuery];
        }
        var sslMode = requireSsl ? SslMode.Require : SslMode.Prefer;
        if (query.Contains("sslmode=disable", StringComparison.OrdinalIgnoreCase))
            sslMode = SslMode.Disable;
        else if (query.Contains("sslmode=require", StringComparison.OrdinalIgnoreCase))
            sslMode = SslMode.Require;
        var builder = new NpgsqlConnectionStringBuilder
        {
            Host = host,
            Port = port,
            Database = Uri.UnescapeDataString(database),
            SslMode = sslMode,
            Timeout = 10,          // connection-open timeout (seconds)
            CommandTimeout = 30,   // per-statement timeout (seconds)
        };
        if (!string.IsNullOrWhiteSpace(userInfo))
        {
            var credentials = userInfo.Split(':', 2);
            builder.Username = Uri.UnescapeDataString(credentials[0]);
            if (credentials.Length > 1) builder.Password = Uri.UnescapeDataString(credentials[1]);
        }
        return builder.ConnectionString;
    }

    public async Task EnsureApplicationSchemaAsync()
    {
        const string sql = """
            alter table blood_requests add column if not exists requester_email text;
            create table if not exists app_notifications (
                id uuid primary key default gen_random_uuid(),
                clerk_user_id text not null,
                type text not null,
                title text not null,
                message text not null,
                link text,
                read_at timestamptz,
                email_status text not null default 'PENDING',
                created_at timestamptz not null default now(),
                updated_at timestamptz not null default now()
            );
            create index if not exists app_notifications_user_idx on app_notifications (clerk_user_id, created_at desc);
            create index if not exists app_notifications_unread_idx on app_notifications (clerk_user_id, read_at);
            create table if not exists chat_tickets (
                id uuid primary key default gen_random_uuid(),
                ticket_code text unique not null,
                requester_clerk_id text not null,
                requester_name text not null,
                requester_email text,
                donor_id uuid not null,
                donor_name text not null,
                donor_clerk_id text,
                donor_email text,
                subject text not null,
                status text not null default 'OPEN',
                created_at timestamptz not null default now(),
                updated_at timestamptz not null default now()
            );
            create index if not exists chat_tickets_requester_idx on chat_tickets (requester_clerk_id);
            create index if not exists chat_tickets_donor_idx on chat_tickets (donor_clerk_id);
            create table if not exists chat_ticket_messages (
                id uuid primary key default gen_random_uuid(),
                ticket_id uuid not null references chat_tickets(id) on delete cascade,
                sender_clerk_id text not null,
                sender_name text not null,
                body text not null,
                sent_at timestamptz not null default now()
            );
            create index if not exists chat_ticket_messages_ticket_idx on chat_ticket_messages (ticket_id, sent_at);
            create table if not exists admin_settings (
                key text primary key,
                value text not null,
                updated_at timestamptz not null default now()
            );
            create table if not exists app_users (
                id text primary key,
                email text,
                name text,
                picture text,
                created_at timestamptz not null default now(),
                updated_at timestamptz not null default now()
            );
            """;
        await using var connection = await OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        await command.ExecuteNonQueryAsync();
    }

    /// <summary>Creates or refreshes a signed-in user's profile record from their Google account.</summary>
    public async Task UpsertAppUserAsync(string id, string? email, string? name, string? picture)
    {
        const string sql = """
            insert into app_users (id, email, name, picture, created_at, updated_at)
            values (@id, @email, @name, @picture, now(), now())
            on conflict (id) do update set
                email = excluded.email,
                name = excluded.name,
                picture = excluded.picture,
                updated_at = now()
            """;
        await using var connection = await OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.AddWithValue("id", id);
        command.Parameters.Add("email", NpgsqlDbType.Text).Value = (object?)email ?? DBNull.Value;
        command.Parameters.Add("name", NpgsqlDbType.Text).Value = (object?)name ?? DBNull.Value;
        command.Parameters.Add("picture", NpgsqlDbType.Text).Value = (object?)picture ?? DBNull.Value;
        await command.ExecuteNonQueryAsync();
    }

    // ── Admin settings (key-value store) ────────────────────────────────────
    public async Task<string?> GetSettingAsync(string key)
    {
        const string sql = "select value from admin_settings where key = @key";
        await using var connection = await OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.AddWithValue("key", key);
        var result = await command.ExecuteScalarAsync();
        return result as string;
    }

    public async Task UpsertSettingAsync(string key, string value)
    {
        const string sql = """
            insert into admin_settings (key, value, updated_at)
            values (@key, @value, now())
            on conflict (key) do update set value = excluded.value, updated_at = now()
            """;
        await using var connection = await OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.AddWithValue("key", key);
        command.Parameters.AddWithValue("value", value);
        await command.ExecuteNonQueryAsync();
    }

    public async Task DeleteSettingAsync(string key)
    {
        const string sql = "delete from admin_settings where key = @key";
        await using var connection = await OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.AddWithValue("key", key);
        await command.ExecuteNonQueryAsync();
    }

    // ── Ticket-based donor messaging ─────────────────────────────────────────

    public async Task<ChatTicketDto?> CreateTicketAsync(
        string userId, string userName, string? userEmail,
        Guid donorId, string subject, string firstMessage)
    {
        await using var connection = await OpenAsync();

        // Load donor info
        await using var donorCmd = new NpgsqlCommand(
            "select name, email, clerk_user_id from donors where id = @id", connection);
        donorCmd.Parameters.AddWithValue("id", donorId);
        await using var donorReader = await donorCmd.ExecuteReaderAsync();
        if (!await donorReader.ReadAsync()) return null;
        var donorName = donorReader.GetString(0);
        var donorEmail = NullableString(donorReader, 1);
        var donorClerkId = NullableString(donorReader, 2);
        await donorReader.CloseAsync();

        var ticketCode = $"TKT-{DateTime.UtcNow:yyyyMMdd}-{Guid.NewGuid().ToString("N")[..8].ToUpper()}";

        await using var ticketCmd = new NpgsqlCommand("""
            insert into chat_tickets
                (ticket_code, requester_clerk_id, requester_name, requester_email,
                 donor_id, donor_name, donor_clerk_id, donor_email, subject)
            values (@code, @rcId, @rcName, @rcEmail, @donorId, @dName, @dClerkId, @dEmail, @subject)
            returning id, created_at, updated_at
            """, connection);
        ticketCmd.Parameters.AddWithValue("code", ticketCode);
        ticketCmd.Parameters.AddWithValue("rcId", userId);
        ticketCmd.Parameters.AddWithValue("rcName", userName);
        ticketCmd.Parameters.Add("rcEmail", NpgsqlDbType.Text).Value = (object?)userEmail ?? DBNull.Value;
        ticketCmd.Parameters.AddWithValue("donorId", donorId);
        ticketCmd.Parameters.AddWithValue("dName", donorName);
        ticketCmd.Parameters.Add("dClerkId", NpgsqlDbType.Text).Value = (object?)donorClerkId ?? DBNull.Value;
        ticketCmd.Parameters.Add("dEmail", NpgsqlDbType.Text).Value = (object?)donorEmail ?? DBNull.Value;
        ticketCmd.Parameters.AddWithValue("subject", subject);

        await using var ticketReader = await ticketCmd.ExecuteReaderAsync();
        if (!await ticketReader.ReadAsync()) return null;
        var ticketId = ticketReader.GetGuid(0);
        var createdAt = ticketReader.GetFieldValue<DateTimeOffset>(1);
        await ticketReader.CloseAsync();

        await using var msgCmd = new NpgsqlCommand("""
            insert into chat_ticket_messages (ticket_id, sender_clerk_id, sender_name, body)
            values (@tid, @sid, @sname, @body)
            returning id, sent_at
            """, connection);
        msgCmd.Parameters.AddWithValue("tid", ticketId);
        msgCmd.Parameters.AddWithValue("sid", userId);
        msgCmd.Parameters.AddWithValue("sname", userName);
        msgCmd.Parameters.AddWithValue("body", firstMessage);
        await using var msgReader = await msgCmd.ExecuteReaderAsync();
        if (!await msgReader.ReadAsync()) return null;
        var msgId = msgReader.GetGuid(0);
        var sentAt = msgReader.GetFieldValue<DateTimeOffset>(1);
        await msgReader.CloseAsync(); // must close before next command on same connection

        var msg = new ChatTicketMessageDto(msgId, userId, userName, firstMessage, sentAt);

        // In-app notification for the donor
        if (!string.IsNullOrWhiteSpace(donorClerkId))
        {
            await using var notifCmd = new NpgsqlCommand("""
                insert into app_notifications (clerk_user_id, type, title, message, link)
                values (@uid, 'ticket_message', @title, @body, @link)
                """, connection);
            notifCmd.Parameters.AddWithValue("uid", donorClerkId);
            notifCmd.Parameters.AddWithValue("title", $"New message: {subject}");
            notifCmd.Parameters.AddWithValue("body", $"{userName}: {(firstMessage.Length > 120 ? firstMessage[..120] + "…" : firstMessage)}");
            notifCmd.Parameters.AddWithValue("link", $"/tickets/{ticketId}");
            await notifCmd.ExecuteNonQueryAsync();
        }

        return new ChatTicketDto(ticketId, ticketCode, subject, "OPEN",
            userId, userName, userEmail,
            donorId, donorName, donorClerkId, donorEmail,
            createdAt, createdAt, new[] { msg });
    }

    /// <summary>Updates donor email in the donors table so ticket notifications reach them.</summary>
    public async Task SyncDonorEmailAsync(string userId, string email)
    {
        await using var connection = await OpenAsync();
        await using var cmd = new NpgsqlCommand("""
            update donors set email = @email, updated_at = now()
            where clerk_user_id = @userId and (email is null or email <> @email)
            """, connection);
        cmd.Parameters.AddWithValue("userId", userId);
        cmd.Parameters.AddWithValue("email", email);
        await cmd.ExecuteNonQueryAsync();
    }

    public async Task<IReadOnlyList<ChatTicketDto>> ListTicketsAsync(string userId)
    {
        const string sql = """
            select id, ticket_code, subject, status,
                   requester_clerk_id, requester_name, requester_email,
                   donor_id, donor_name, donor_clerk_id, donor_email,
                   created_at, updated_at
            from chat_tickets
            where requester_clerk_id = @userId or donor_clerk_id = @userId
            order by updated_at desc
            """;
        await using var connection = await OpenAsync();
        await using var cmd = new NpgsqlCommand(sql, connection);
        cmd.Parameters.AddWithValue("userId", userId);
        var results = new List<ChatTicketDto>();
        await using var reader = await cmd.ExecuteReaderAsync();
        while (await reader.ReadAsync())
            results.Add(new ChatTicketDto(
                reader.GetGuid(0), reader.GetString(1), reader.GetString(2), reader.GetString(3),
                reader.GetString(4), reader.GetString(5), NullableString(reader, 6),
                reader.GetGuid(7), reader.GetString(8), NullableString(reader, 9), NullableString(reader, 10),
                reader.GetFieldValue<DateTimeOffset>(11), reader.GetFieldValue<DateTimeOffset>(12),
                Array.Empty<ChatTicketMessageDto>()));
        return results;
    }

    public async Task<ChatTicketDto?> GetTicketAsync(Guid ticketId, string userId)
    {
        await using var connection = await OpenAsync();
        await using var ticketCmd = new NpgsqlCommand("""
            select id, ticket_code, subject, status,
                   requester_clerk_id, requester_name, requester_email,
                   donor_id, donor_name, donor_clerk_id, donor_email,
                   created_at, updated_at
            from chat_tickets
            where id = @id and (requester_clerk_id = @userId or donor_clerk_id = @userId)
            """, connection);
        ticketCmd.Parameters.AddWithValue("id", ticketId);
        ticketCmd.Parameters.AddWithValue("userId", userId);
        await using var tr = await ticketCmd.ExecuteReaderAsync();
        if (!await tr.ReadAsync()) return null;
        var ticket = new ChatTicketDto(
            tr.GetGuid(0), tr.GetString(1), tr.GetString(2), tr.GetString(3),
            tr.GetString(4), tr.GetString(5), NullableString(tr, 6),
            tr.GetGuid(7), tr.GetString(8), NullableString(tr, 9), NullableString(tr, 10),
            tr.GetFieldValue<DateTimeOffset>(11), tr.GetFieldValue<DateTimeOffset>(12),
            Array.Empty<ChatTicketMessageDto>());
        await tr.CloseAsync();

        await using var msgCmd = new NpgsqlCommand("""
            select id, sender_clerk_id, sender_name, body, sent_at
            from chat_ticket_messages where ticket_id = @id order by sent_at asc
            """, connection);
        msgCmd.Parameters.AddWithValue("id", ticketId);
        var messages = new List<ChatTicketMessageDto>();
        await using var mr = await msgCmd.ExecuteReaderAsync();
        while (await mr.ReadAsync())
            messages.Add(new ChatTicketMessageDto(
                mr.GetGuid(0), mr.GetString(1), mr.GetString(2),
                mr.GetString(3), mr.GetFieldValue<DateTimeOffset>(4)));
        return ticket with { Messages = messages };
    }

    public async Task<TicketMessageDelivery?> AddTicketMessageAsync(
        Guid ticketId, string userId, string senderName, string body)
    {
        await using var connection = await OpenAsync();
        await using var ticketCmd = new NpgsqlCommand("""
            select ticket_code, subject,
                   requester_clerk_id, requester_email,
                   donor_clerk_id, donor_email
            from chat_tickets
            where id = @id and (requester_clerk_id = @userId or donor_clerk_id = @userId)
            """, connection);
        ticketCmd.Parameters.AddWithValue("id", ticketId);
        ticketCmd.Parameters.AddWithValue("userId", userId);
        await using var tr = await ticketCmd.ExecuteReaderAsync();
        if (!await tr.ReadAsync()) return null;
        var ticketCode = tr.GetString(0);
        var subject = tr.GetString(1);
        var requesterClerkId = tr.GetString(2);
        var requesterEmail = NullableString(tr, 3);
        var donorClerkId = NullableString(tr, 4);
        var donorEmail = NullableString(tr, 5);
        await tr.CloseAsync();

        await using var msgCmd = new NpgsqlCommand("""
            insert into chat_ticket_messages (ticket_id, sender_clerk_id, sender_name, body)
            values (@tid, @sid, @sname, @body)
            returning id, sent_at
            """, connection);
        msgCmd.Parameters.AddWithValue("tid", ticketId);
        msgCmd.Parameters.AddWithValue("sid", userId);
        msgCmd.Parameters.AddWithValue("sname", senderName);
        msgCmd.Parameters.AddWithValue("body", body);
        await using var mr = await msgCmd.ExecuteReaderAsync();
        if (!await mr.ReadAsync()) return null;
        var msgId = mr.GetGuid(0);
        var sentAt = mr.GetFieldValue<DateTimeOffset>(1);
        await mr.CloseAsync();

        await using var updCmd = new NpgsqlCommand(
            "update chat_tickets set updated_at = now() where id = @id", connection);
        updCmd.Parameters.AddWithValue("id", ticketId);
        await updCmd.ExecuteNonQueryAsync();

        var isRequester = userId == requesterClerkId;
        var recipientEmail = isRequester ? donorEmail : requesterEmail;
        var recipientClerkId = isRequester ? donorClerkId : requesterClerkId;

        // In-app notification for the other party
        if (!string.IsNullOrWhiteSpace(recipientClerkId))
        {
            await using var notifCmd = new NpgsqlCommand("""
                insert into app_notifications (clerk_user_id, type, title, message, link)
                values (@uid, 'ticket_message', @title, @body, @link)
                """, connection);
            notifCmd.Parameters.AddWithValue("uid", recipientClerkId);
            notifCmd.Parameters.AddWithValue("title", $"Re: {subject}");
            notifCmd.Parameters.AddWithValue("body", $"{senderName}: {(body.Length > 120 ? body[..120] + "…" : body)}");
            notifCmd.Parameters.AddWithValue("link", $"/tickets/{ticketId}");
            await notifCmd.ExecuteNonQueryAsync();
        }

        var msg = new ChatTicketMessageDto(msgId, userId, senderName, body, sentAt);
        return new TicketMessageDelivery(msg, recipientEmail, ticketCode, subject, isRequester);
    }

    private const string DonorSelect = """
        select donors.id, donors.name, donors.phone, donors.email, donors.city, donors.province,
               donors.area, donors.blood_group, donors.gender, donors.age,
               donors.last_donation_date, donors.preferred_contact, donors.available_for_emergency,
               donors.verification_status, donors.verification_date, donors.eligibility_status,
               donors.eligibility_reason, donors.total_donations, donors.emergency_donations,
               donors.response_rate
        from donors
        """;

    private const string RequestSelect = """
        select id, request_code, patient_name, blood_group, units, hospital_name, city, area,
               emergency_level, required_by, attendant_name, attendant_phone, notes, status,
               priority_score, ai_priority, ai_priority_reason
        from blood_requests
        """;

    private static DonorDto ReadDonor(NpgsqlDataReader reader, int offset = 0, bool maskContact = true)
        => new(
            reader.GetGuid(offset), reader.GetString(offset + 1),
            maskContact ? MaskPhone(reader.GetString(offset + 2)) : reader.GetString(offset + 2),
            maskContact ? null : NullableString(reader, offset + 3),
            reader.GetString(offset + 4), reader.GetString(offset + 5), reader.GetString(offset + 6),
            reader.GetString(offset + 7), NullableString(reader, offset + 8), reader.GetInt32(offset + 9),
            NullableDate(reader, offset + 10), reader.GetString(offset + 11), reader.GetBoolean(offset + 12),
            reader.GetString(offset + 13), NullableDate(reader, offset + 14), reader.GetString(offset + 15),
            reader.GetString(offset + 16), 0, reader.GetInt32(offset + 17), reader.GetInt32(offset + 18),
            0, reader.GetInt32(offset + 19));

    private static DonorDto ReadDonor(NpgsqlDataReader reader)
        => ReadDonor(reader, 0);

    private static BloodRequestDto ReadRequest(NpgsqlDataReader reader)
        => new(
            reader.GetGuid(0), reader.GetString(1), reader.GetString(2), reader.GetString(3), reader.GetInt32(4),
            reader.GetString(5), reader.GetString(6), reader.GetString(7), reader.GetString(8),
            reader.GetFieldValue<DateTimeOffset>(9), reader.GetString(10), MaskPhone(reader.GetString(11)),
            NullableString(reader, 12), reader.GetString(13), reader.GetInt32(14),
            new AiPriorityDto(reader.GetString(15), reader.GetString(16)), Array.Empty<DonorDto>());

    // ── Admin: helpers ───────────────────────────────────────────────────────
    public async Task<string?> GetDonorEmailAsync(string clerkUserId)
    {
        const string sql = "select email from donors where clerk_user_id = @id limit 1";
        await using var connection = await OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.AddWithValue("id", clerkUserId);
        var result = await command.ExecuteScalarAsync();
        return result as string;
    }

    // ── Admin: users ────────────────────────────────────────────────────────
    public async Task<IReadOnlyList<(string Id, string? Email, string? Name, DateTimeOffset CreatedAt)>> ListAllAppUsersAsync()
    {
        const string sql = "select id, email, name, created_at from app_users order by created_at desc";
        await using var connection = await OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        await using var reader = await command.ExecuteReaderAsync();
        var results = new List<(string, string?, string?, DateTimeOffset)>();
        while (await reader.ReadAsync())
            results.Add((reader.GetString(0), NullableString(reader, 1), NullableString(reader, 2), reader.GetFieldValue<DateTimeOffset>(3)));
        return results;
    }

    /// Returns a dictionary of donor rows keyed by clerk_user_id for fast lookup.
    public async Task<Dictionary<string, AdminUserDto>> GetDonorMapAsync()
    {
        const string sql = """
            select d.clerk_user_id, d.email, d.name, d.blood_group, d.city,
                   d.available_for_emergency, d.verification_status <> 'Unverified', d.created_at
            from donors d
            where d.clerk_user_id is not null
            """;
        await using var connection = await OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        await using var reader = await command.ExecuteReaderAsync();
        var map = new Dictionary<string, AdminUserDto>();
        while (await reader.ReadAsync())
        {
            var uid = reader.GetString(0);
            map[uid] = new AdminUserDto(
                uid,
                NullableString(reader, 1),
                NullableString(reader, 2),
                NullableString(reader, 3),
                NullableString(reader, 4),
                reader.IsDBNull(5) ? null : reader.GetBoolean(5),
                reader.IsDBNull(6) ? null : reader.GetBoolean(6),
                reader.GetFieldValue<DateTimeOffset>(7),
                HasDonorProfile: true);
        }
        return map;
    }

    // ── Admin: hospitals CRUD ────────────────────────────────────────────────
    public async Task<HospitalDto> CreateHospitalAsync(HospitalInput input)
    {
        const string sql = """
            insert into hospitals
                (name, kind, city, area, address, phone, emergency_phone, maps_query,
                 services, beds_available, oxygen_available, availability_updated_at, verified)
            values (@name, @kind, @city, @area, @address, @phone, @emergencyPhone, @mapsQuery,
                    @services, @beds, @oxygen, now(), @verified)
            returning id, name, kind, city, area, address, phone, emergency_phone, maps_query, services,
                      beds_available, oxygen_available, availability_updated_at, verified
            """;
        await using var connection = await OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.AddWithValue("name", input.Name);
        command.Parameters.AddWithValue("kind", input.Kind);
        command.Parameters.AddWithValue("city", input.City);
        command.Parameters.AddWithValue("area", input.Area);
        command.Parameters.AddWithValue("address", input.Address);
        command.Parameters.AddWithValue("phone", input.Phone);
        command.Parameters.Add("emergencyPhone", NpgsqlDbType.Text).Value = (object?)input.EmergencyPhone ?? DBNull.Value;
        command.Parameters.Add("mapsQuery", NpgsqlDbType.Text).Value = (object?)input.MapsQuery ?? DBNull.Value;
        command.Parameters.AddWithValue("services", input.Services ?? "");
        command.Parameters.Add("beds", NpgsqlDbType.Integer).Value = (object?)input.BedsAvailable ?? DBNull.Value;
        command.Parameters.Add("oxygen", NpgsqlDbType.Boolean).Value = (object?)input.OxygenAvailable ?? DBNull.Value;
        command.Parameters.AddWithValue("verified", input.Verified);
        await using var reader = await command.ExecuteReaderAsync();
        await reader.ReadAsync();
        return ReadHospital(reader);
    }

    public async Task<HospitalDto?> UpdateHospitalAsync(Guid id, HospitalInput input)
    {
        const string sql = """
            update hospitals set
                name = @name, kind = @kind, city = @city, area = @area, address = @address,
                phone = @phone, emergency_phone = @emergencyPhone, maps_query = @mapsQuery,
                services = @services, beds_available = @beds, oxygen_available = @oxygen,
                verified = @verified, updated_at = now()
            where id = @id
            returning id, name, kind, city, area, address, phone, emergency_phone, maps_query, services,
                      beds_available, oxygen_available, availability_updated_at, verified
            """;
        await using var connection = await OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.AddWithValue("id", id);
        command.Parameters.AddWithValue("name", input.Name);
        command.Parameters.AddWithValue("kind", input.Kind);
        command.Parameters.AddWithValue("city", input.City);
        command.Parameters.AddWithValue("area", input.Area);
        command.Parameters.AddWithValue("address", input.Address);
        command.Parameters.AddWithValue("phone", input.Phone);
        command.Parameters.Add("emergencyPhone", NpgsqlDbType.Text).Value = (object?)input.EmergencyPhone ?? DBNull.Value;
        command.Parameters.Add("mapsQuery", NpgsqlDbType.Text).Value = (object?)input.MapsQuery ?? DBNull.Value;
        command.Parameters.AddWithValue("services", input.Services ?? "");
        command.Parameters.Add("beds", NpgsqlDbType.Integer).Value = (object?)input.BedsAvailable ?? DBNull.Value;
        command.Parameters.Add("oxygen", NpgsqlDbType.Boolean).Value = (object?)input.OxygenAvailable ?? DBNull.Value;
        command.Parameters.AddWithValue("verified", input.Verified);
        await using var reader = await command.ExecuteReaderAsync();
        return await reader.ReadAsync() ? ReadHospital(reader) : null;
    }

    public async Task<bool> DeleteHospitalAsync(Guid id)
    {
        const string sql = "delete from hospitals where id = @id";
        await using var connection = await OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.AddWithValue("id", id);
        return await command.ExecuteNonQueryAsync() > 0;
    }

    private static HospitalDto ReadHospital(NpgsqlDataReader reader)
        => new(
            reader.GetGuid(0), reader.GetString(1), reader.GetString(2), reader.GetString(3), reader.GetString(4),
            reader.GetString(5), reader.GetString(6), NullableString(reader, 7), reader.GetString(8), reader.GetString(9),
            reader.IsDBNull(10) ? null : reader.GetInt32(10),
            reader.IsDBNull(11) ? null : reader.GetBoolean(11),
            reader.IsDBNull(12) ? null : reader.GetFieldValue<DateTimeOffset>(12),
            reader.GetBoolean(13));

    private static MedicineReminderDto ReadMedicine(NpgsqlDataReader reader)
        => new(
            reader.GetGuid(0), reader.GetString(1), reader.GetString(2), reader.GetString(3), reader.GetString(4),
            NullableString(reader, 5), reader.GetBoolean(6),
            reader.IsDBNull(7) ? null : reader.GetFieldValue<DateTimeOffset>(7), reader.GetInt32(8),
            reader.IsDBNull(9) ? 0 : Convert.ToInt32(reader.GetValue(9)));

    private static FamilyMemberDto ReadFamilyMember(NpgsqlDataReader reader)
        => new(
            reader.GetGuid(0), reader.GetString(1), reader.GetString(2), NullableString(reader, 3),
            NullableString(reader, 4), reader.GetString(5), reader.GetBoolean(6), reader.GetBoolean(7));

    private static FamilyAlertDto ReadFamilyAlert(NpgsqlDataReader reader)
        => new(
            reader.GetGuid(0), reader.IsDBNull(1) ? null : reader.GetGuid(1), reader.GetString(2),
            reader.GetString(3), reader.GetString(4), reader.GetString(5), reader.GetFieldValue<DateTimeOffset>(6));

    private static DateOnly? ParseDate(string? value)
        => DateOnly.TryParse(value, out var date) ? date : null;

    private static string? NullableDate(NpgsqlDataReader reader, int index)
        => reader.IsDBNull(index) ? null : reader.GetFieldValue<DateOnly>(index).ToString("yyyy-MM-dd");

    private static string? NullableString(NpgsqlDataReader reader, int index)
        => reader.IsDBNull(index) ? null : reader.GetString(index);

    private static string MaskPhone(string phone)
    {
        var digits = new string(phone.Where(char.IsDigit).ToArray());
        return digits.Length < 7 ? "Contact available after acceptance" : $"+{digits[..2]} {digits[2..5]} XXX {digits[^4..]}";
    }
}