namespace LifeLink.Api;

public sealed record GooglePayload(string Sub, string? Email, string? Name, string? Picture);

public sealed record DonorDto(
    Guid Id,
    string Name,
    string Phone,
    string? Email,
    string City,
    string Province,
    string Area,
    string BloodGroup,
    string? Gender,
    int Age,
    string? LastDonationDate,
    string PreferredContact,
    bool AvailableForEmergency,
    string VerificationStatus,
    string? VerificationDate,
    string EligibilityStatus,
    string EligibilityReason,
    int MatchScore = 0,
    int TotalDonations = 0,
    int EmergencyDonations = 0,
    double DistanceKm = 0,
    int ResponseRate = 0);

public sealed record BloodRequestDto(
    Guid Id,
    string RequestId,
    string PatientName,
    string BloodGroup,
    int Units,
    string HospitalName,
    string City,
    string Area,
    string EmergencyLevel,
    DateTimeOffset RequiredBy,
    string AttendantName,
    string AttendantPhone,
    string? Notes,
    string Status,
    int PriorityScore,
    AiPriorityDto AiPriority,
    IReadOnlyList<DonorDto> Matches);

public sealed record AiPriorityDto(string Level, string Reason);

public sealed record DonorInput(
    string Name,
    string Phone,
    string City,
    string Province,
    string Area,
    string BloodGroup,
    int Age,
    string PreferredContact,
    bool AvailableForEmergency = true,
    string? Email = null,
    string? Gender = null,
    string? DateOfBirth = null,
    string? LastDonationDate = null);

public sealed record BloodRequestInput(
    string PatientName,
    string BloodGroup,
    int Units,
    string HospitalName,
    string City,
    string Area,
    string EmergencyLevel,
    DateTimeOffset RequiredBy,
    string AttendantName,
    string AttendantPhone,
    string? Notes = null);

public sealed record EligibilityInput(int Age, bool HealthyToday, DateOnly? LastDonationDate);
public sealed record EligibilityResult(bool Eligible, string Reason, string Disclaimer);
public sealed record ResponseInput(string Status);

public sealed record NotificationDto(
    Guid Id,
    string Type,
    string Title,
    string Message,
    string? Link,
    bool Read,
    DateTimeOffset CreatedAt);

public sealed record RequestResponseResult(
    Guid AlertId,
    Guid? RoomId,
    string Status,
    string RequestCode,
    string RequesterUserId,
    string? RequesterEmail,
    string RequesterName,
    string Message);

public sealed record MessageDeliveryResult(
    MatchMessageDto Message,
    string RecipientUserId,
    string? RecipientEmail,
    string NotificationTitle,
    string NotificationMessage);

public sealed record AlertDto(
    Guid Id,
    Guid RequestId,
    string RequestCode,
    string Title,
    string Message,
    string Status,
    DateTimeOffset CreatedAt,
    string HospitalName,
    string City,
    string BloodGroup,
    int Units,
    string EmergencyLevel,
    DonorDto Donor);

public sealed record HealthAssistantImage(string MimeType, string Data);
public sealed record HealthAssistantMessage(string Role, string Content, HealthAssistantImage? Image = null);
public sealed record HealthAssistantInput(IReadOnlyList<HealthAssistantMessage> Messages);
public sealed record HealthAssistantResult(string Message, bool Urgent, string SafetyNote);

public sealed record MatchRoomDto(
    Guid Id,
    Guid RequestId,
    string RequestCode,
    string PatientName,
    string BloodGroup,
    int Units,
    string HospitalName,
    string City,
    string Area,
    string EmergencyLevel,
    DateTimeOffset RequiredBy,
    string Status,
    string Role,
    MatchRoomCounterpartDto Counterpart,
    DateTimeOffset? LastMessageAt,
    DateTimeOffset CreatedAt);

public sealed record MatchRoomCounterpartDto(string Name, string Role, string City);
public sealed record MatchMessageDto(Guid Id, Guid RoomId, string SenderRole, string Body, DateTimeOffset CreatedAt);
public sealed record MatchContactShareDto(Guid Id, string Type, string Value, string SharedByRole, DateTimeOffset CreatedAt);
public sealed record MatchLocationShareDto(Guid Id, double Latitude, double Longitude, double? Accuracy, DateTimeOffset ExpiresAt, string SharedByRole, DateTimeOffset UpdatedAt);
public sealed record MatchRoomDetailDto(
    Guid Id,
    Guid RequestId,
    string RequestCode,
    string PatientName,
    string BloodGroup,
    int Units,
    string HospitalName,
    string City,
    string Area,
    string EmergencyLevel,
    DateTimeOffset RequiredBy,
    string Status,
    string Role,
    MatchRoomCounterpartDto Counterpart,
    DateTimeOffset? LastMessageAt,
    DateTimeOffset CreatedAt,
    IReadOnlyList<MatchMessageDto> Messages,
    IReadOnlyList<MatchContactShareDto> Contacts,
    IReadOnlyList<MatchLocationShareDto> Locations);
public sealed record MatchMessageInput(string Body);
public sealed record MatchContactInput(string Type);
public sealed record MatchLocationInput(double Latitude, double Longitude, double? Accuracy, int ExpiresInMinutes);
public sealed record DonorUpdateInput(
    string? Phone = null,
    string? Email = null,
    string? City = null,
    string? Province = null,
    string? Area = null,
    string? PreferredContact = null,
    bool? AvailableForEmergency = null,
    string? LastDonationDate = null);
public sealed record DonationDto(Guid Id, Guid RequestId, DateOnly Date, string HospitalName, string BloodGroup, int Units, string Status, bool Emergency);
public sealed record DashboardStatsDto(int TotalDonations, int EmergencyDonations, string CurrentEligibility, string? LastDonation);
public sealed record DashboardDto(
    DonorDto? Donor,
    DashboardStatsDto? Stats,
    IReadOnlyList<AlertDto> Alerts,
    IReadOnlyList<DonationDto> Upcoming,
    IReadOnlyList<NotificationDto> Notifications,
    IReadOnlyList<MatchRoomDto> MatchRooms);
public sealed record AdminCityCountDto(string City, int Count);
public sealed record AdminBloodGroupCountDto(string BloodGroup, int Count);
public sealed record AdminOverviewDto(
    int TotalDonors,
    int VerifiedDonors,
    int ActiveRequests,
    int CriticalRequests,
    int SuccessfulMatches,
    int PendingRequests,
    int DonationsCompleted,
    IReadOnlyList<AdminCityCountDto> DonorsByCity,
    IReadOnlyList<AdminBloodGroupCountDto> BloodGroupAvailability,
    IReadOnlyList<AlertDto> RecentAlerts);

public sealed record HospitalDto(
    Guid Id,
    string Name,
    string Kind,
    string City,
    string Area,
    string Address,
    string Phone,
    string? EmergencyPhone,
    string MapsQuery,
    string Services,
    int? BedsAvailable,
    bool? OxygenAvailable,
    DateTimeOffset? AvailabilityUpdatedAt,
    bool Verified);

public sealed record HospitalAvailabilityInput(int? BedsAvailable, bool? OxygenAvailable);

public sealed record HospitalInput(
    string Name,
    string Kind,
    string City,
    string Area,
    string Address,
    string Phone,
    string? EmergencyPhone,
    string? MapsQuery,
    string? Services,
    int? BedsAvailable,
    bool? OxygenAvailable,
    bool Verified = false);

public sealed record AdminSettingInput(string Value);
public sealed record AdminSettingDto(string Key, string? Value, bool IsSet);

public sealed record AdminUserDto(
    string ClerkUserId,
    string? Email,
    string? Name,
    string? BloodGroup,
    string? City,
    bool? AvailableForEmergency,
    bool? Verified,
    DateTimeOffset CreatedAt,
    bool HasDonorProfile = false);

public sealed record MedicineReminderDto(
    Guid Id,
    string Name,
    string Dosage,
    string Frequency,
    string ScheduleTime,
    string? Notes,
    bool Active,
    DateTimeOffset? LastTakenAt,
    int TakenCount,
    int TakenToday);

public sealed record MedicineReminderInput(
    string Name,
    string Dosage,
    string Frequency,
    string ScheduleTime,
    string? Notes = null);

public sealed record MedicineReminderUpdateInput(
    string? Name = null,
    string? Dosage = null,
    string? Frequency = null,
    string? ScheduleTime = null,
    string? Notes = null,
    bool? Active = null);

public sealed record FamilyMemberDto(
    Guid Id,
    string Name,
    string Relation,
    string? Phone,
    string? Email,
    string Status,
    bool AlertsEnabled,
    bool LocationAllowed);

public sealed record FamilyMemberInput(
    string Name,
    string Relation,
    string? Phone = null,
    string? Email = null,
    bool AlertsEnabled = true,
    bool LocationAllowed = false);

public sealed record FamilyMemberUpdateInput(
    bool? AlertsEnabled = null,
    bool? LocationAllowed = null);

public sealed record FamilyAlertDto(
    Guid Id,
    Guid? FamilyMemberId,
    string Type,
    string Title,
    string Message,
    string Status,
    DateTimeOffset CreatedAt);

public sealed record SosInput(double? Latitude, double? Longitude, bool ShareLocation);
public sealed record FamilyCallInput(bool ShareLocation, double? Latitude, double? Longitude);
public sealed record FamilyActionResult(Guid Id, string Status, bool LocationShared, int Recipients);

// ── Ticket-based donor messaging ──────────────────────────────────────────────
public sealed record ChatTicketMessageDto(
    Guid Id,
    string SenderClerkId,
    string SenderName,
    string Body,
    DateTimeOffset SentAt);

public sealed record ChatTicketDto(
    Guid Id,
    string TicketCode,
    string Subject,
    string Status,
    string RequesterClerkId,
    string RequesterName,
    string? RequesterEmail,
    Guid DonorId,
    string DonorName,
    string? DonorClerkId,
    string? DonorEmail,
    DateTimeOffset CreatedAt,
    DateTimeOffset UpdatedAt,
    IReadOnlyList<ChatTicketMessageDto> Messages);

public sealed record CreateTicketInput(
    string DonorId,
    string Subject,
    string Message,
    string? SenderName = null);

public sealed record AddTicketMessageInput(string Body, string? SenderName = null);
public sealed record SyncEmailInput(string? Email = null);


public sealed record TicketMessageDelivery(
    ChatTicketMessageDto Message,
    string? RecipientEmail,
    string TicketCode,
    string Subject,
    bool IsRequesterSending);