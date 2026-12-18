import { CommonModule } from '@angular/common';
import { HttpClient, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { AfterViewChecked, AfterViewInit, Component, ElementRef, HostListener, Injectable, OnDestroy, OnInit, ViewChild, effect, inject, signal, NgZone } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink, RouterLinkActive, RouterOutlet, Routes, Router } from '@angular/router';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { forkJoin, Observable } from 'rxjs';

type Language = 'en' | 'ur' | 'pa' | 'ps' | 'sd' | 'bal' | 'zh';

const copy: Record<Language, Record<string, string>> = {
  en: {
    // existing
    find: 'Find blood', request: 'Request blood', assistant: 'Health AI', signIn: 'Sign in / Log in', signOutBtn: 'Sign out',
    accountDashboard: 'Dashboard', donorProfile: 'My donor profile', accountMenuLabel: 'Open profile menu',
    eyebrow: 'Pakistan / response network', hero: 'Good people, right moment.',
    description: 'LifeLink helps families find compatible blood donors and clear next steps during an emergency, with privacy at the centre.',
    browse: 'Browse available donors', start: 'Start a request', donors: 'Available donors', requests: 'Active requests',
    viewAll: 'View all', privacy: 'Public contact details stay masked until a secure match.',
    askTitle: 'Ask carefully. Understand clearly.', askDescription: 'Describe a health concern in your own language. The assistant gives general information only and always recommends a qualified doctor.',
    send: 'Ask assistant', placeholder: 'Example: Banana khane ke baad stomach pain aur gas ho rahi hai…', doctor: 'Always consult a qualified doctor. This assistant does not diagnose or prescribe.',
    loading: 'Loading live data…', unavailable: 'Live data is temporarily unavailable. Please try again.', noDonors: 'No matching donors are listed right now.', noRequests: 'No active blood requests right now.',
    // nav
    navDonors: 'Donors', navHospitals: 'Hospitals', navElderCare: 'Elder care', navFamily: 'Family', navMessages: 'Messages', navAdmin: 'Admin',
    onlineStatus: 'Online', offlineStatus: 'Offline',
    notifications: 'Notifications', markAllRead: 'Mark all read', allCaughtUp: 'You\'re all caught up ✓', viewAllAlerts: 'View all alerts →',
    footerBrand: 'LifeLink Blood Emergency', footerTag: 'Privacy-first coordination for Pakistan', offlinePlan: 'Offline care plan',
    // home hero
    heroPill: 'Pakistan Response Network — Live', heroH1a: 'Save a life.', heroH1b: 'Right now.',
    heroLead: 'LifeLink connects families with compatible blood donors in minutes — with privacy and dignity at every step.',
    browseDonors: 'Browse donors', heroTrust: 'Trusted by 4,800+ donors across 18 cities', trustedBy: 'Trusted by', donorsCount: 'donors', citiesCount: 'cities', responseCount: 'response', privateCount: 'private',
    networkLive: 'Live — Pakistan', networkUptime: 'Network online 24/7',
    // home features
    f1Title: 'Find the next safe step', f1Body: 'Blood group, availability, eligibility, and location stay clear in one place.',
    f2Title: 'Care for the whole circle', f2Body: 'Keep medicines, family alerts, hospitals, and calls close when pressure is high.',
    f3Title: 'Privacy by design',
    // care cards
    card1Label: '01 / hospitals', card1Title: 'Know where care is ready.', card1Body: 'Compare emergency capacity, call the right desk, and open directions.', card1Link: 'Open directory →',
    card2Label: '02 / elder care', card2Title: 'Make every dose easier.', card2Body: 'Simple reminders, taken tracking, and a voice-assisted SOS.', card2Link: 'Open medicine plan →',
    card3Label: '03 / family circle', card3Title: 'Keep your people close.', card3Body: 'Share the right location signal, send an alert, hand off a group call.', card3Link: 'Open family circle →',
    // callout
    offlineReady: 'Offline ready', offlineTitle: 'Care does not stop at a weak signal.', offlineBody: 'Donor and medicine data can stay available on this device.', viewOffline: 'View offline panel',
    // auth showcase — sign in
    careNetwork: 'Care network', siShowEyebrow: 'Pakistan / care network', siShowH1: 'Good care starts with the right connection.',
    siShowP: 'A calmer way to find blood, support family, and take the next safe step — when every minute matters.',
    siFeat1Title: 'Find a donor', siFeat1Sub: 'Verified, compatible matches', siFeat2Title: 'Care together', siFeat2Sub: 'Medicines, hospitals, family',
    siPrivate: 'Private by design', siAvailable: 'Available when it matters',
    siPanelEyebrow: 'Welcome back', siBack: 'Back to home', siH2: 'Sign in to LifeLink.', siP: 'Continue to your blood and care dashboard.',
    siTrust: 'Your account keeps your care circle in one secure place.',
    // auth showcase — sign up
    suShowEyebrow: 'Join the response network', suShowH1: 'Be the reason someone gets help in time.',
    suShowP: 'Create one secure profile to donate blood, request support, and keep your people close when it matters.',
    suFeat1Title: 'Donate with confidence', suFeat1Sub: 'Eligibility stays clear', suFeat2Title: 'Keep care close', suFeat2Sub: 'Family and medicine support',
    suPrivate: 'Private by design', suFor: 'Built for Pakistan',
    suPanelEyebrow: 'New here?', suBack: 'Back to home', suH2: 'Create your LifeLink account.', suP: 'Join a safer, calmer care network for your circle.',
    suTrust: 'Your profile stays protected and in your control.',
    // dashboard
    dbEyebrow: 'LifeLink / Dashboard', welcomeBack: 'Welcome back,', dbSub: 'Your blood donor network — live across Pakistan.',
    reqBloodBtn: 'Request Blood', browseDonorsBtn: 'Browse Donors', messagesBtn: 'Messages',
    bloodGroupLabel: 'Blood Group', requestsRespondedLabel: 'Requests Responded', livesImpactedLabel: 'Lives Impacted', cityLabel: 'City',
    donorStatusTitle: 'Donor Status', notRegistered: 'Not registered as a donor yet.', registerNow: 'Register now',
    availableEmergency: 'Available for emergencies', onStandby: 'On standby', manageProfile: 'Manage Profile →',
    activeMatchesTitle: 'Active Matches', noActiveMatches: 'No active match rooms right now.', createRequest: 'Create a request', matchRoomLabel: 'Match Room',
    recentAlertsTitle: 'Recent Alerts', seeAll: 'See all →', allCaughtUpAlerts: 'You\'re all caught up — no new alerts.',
    hospitalsLabel: 'Hospitals', hospitalsDesc: 'Find emergency care near you',
    elderCareLabel: 'Elder Care', elderCareDesc: 'Medicine reminders & SOS',
    familyCircleLabel: 'Family Circle', familyCircleDesc: 'Keep your people close',
    healthAILabel: 'Health AI', healthAIDesc: 'Ask about eligibility, symptoms',
    signInDash: 'Sign in to see your dashboard.', signInDashBody: 'Your donor status, matches, and alerts all appear here.',
    // donate blood
    donateTitle: 'Donate with confidence.', donateSubtitle: 'Screen yourself, share your donor details, and choose when you can respond.',
    stepScreen: 'Screen', stepProfile: 'Profile', stepReady: 'Ready',
    step1Title: 'Step 1 / quick eligibility check', step1Desc: 'This is guidance only; trained blood-bank staff make the final decision.',
    ageLabel: 'Age', lastDonationLabel: 'Last donation date', healthyCheck: 'I feel well today and have no active illness',
    checkingElig: 'Checking eligibility…', continueSafely: 'Continue safely',
    step2Title: 'Step 2 / donor profile', step2Desc: 'Contact details stay protected until an accepted match room.',
    fullNameLabel: 'Full name', provinceLabel: 'Province', areaLabel: 'Area', phoneLabel: 'Phone', prefContactLabel: 'Preferred contact',
    availCheck: 'I can respond to emergency requests',
    creatingProfile: 'Creating profile…', createDonorProfile: 'Create donor profile',
    readyToHelp: 'You are ready to help.', openMyProfile: 'Open my profile', viewAlertsBtn: 'View alerts',
    beforeDonate: 'Before you donate', donateTip1: 'Drink water and rest well.', donateTip2: 'Bring identification.',
    donateTip3: 'Let trained staff confirm eligibility.', donateTip4: 'Keep sensitive details out of public chat.',
    signInToRegister: 'Sign in before you register.', signInToRegisterDesc: 'Every donor profile is connected to a secure account.',
    // request blood
    requestTitle: 'Request the right help.', requestDesc: 'Share the details — we will find compatible, available donors in your city right away.',
    privateMatching: 'Private matching',
    stepDetails: 'Details', stepMatch: 'Match', stepChat: 'Chat',
    patientDetails: 'Patient details', patientDetailsDesc: 'Share only what a donor needs to act. Contact info stays private until you connect.',
    patientNameLabel: 'Patient name', unitsNeeded: 'Units needed', emergencyLevelLabel: 'Emergency level',
    hospitalNameLabel: 'Hospital name', areaOrSector: 'Area / sector', requiredByLabel: 'Required by', dateTimeHint: 'Choose a future date and time.',
    attendantName: 'Attendant name', attendantPhone: 'Attendant phone', additionalNotes: 'Additional notes', optionalLabel: '(optional)',
    findDonors: 'Find matching donors →', searchingDonors: 'Searching for compatible donors…',
    whatHappensNext: 'What happens next?',
    nextStep1: 'LifeLink finds compatible, available donors in your city.',
    nextStep2: 'You choose one donor and open a private message.',
    nextStep3: 'The donor receives an email notification instantly.',
    nextStep4: 'Coordinate safely — verify at the hospital blood bank before transfusion.',
    criticalRequest: '⚠ Critical request',
    criticalDesc: 'For life-threatening emergencies also call your city\'s blood bank and hospital emergency desk directly.',
    editDetails: 'Edit details', availableLabel: 'Available', standbyLabel: 'Standby',
    signInReq: 'Sign in to request blood.', signInReqDesc: 'Your request and donor chat must stay connected to a secure account.',
    // donors page
    donorsPageDesc: 'Browse compatible donor cards by blood group and city. Private contact details stay protected until a match is accepted.',
    liveDirectory: 'Live directory', deviceCache: 'Device cache',
    cancelBtn: 'Cancel', messageToLabel: 'Message to', subjectLabel: 'Subject', messageLabel: 'Message', sendingBtn: 'Sending…', sendMessageBtn: 'Send message',
    // requests page
    requestsPageDesc: 'Active requests are visible with hospital and urgency context. Create a request after signing in so matching stays secure.',
    tryAgain: 'Try again',
    reqMatchedH2: 'compatible donors found',
    donorsEyebrow: 'LifeLink / discovery',
    requestsEyebrow: 'LifeLink / urgent need',
    noRequestsDesc: 'Urgent requests will appear here when a family submits one.',
    unitSingle: 'unit needed', unitPlural: 'units needed',
    requiredByPrefix: 'Required', openBtn: 'Open',
    donorDetailsLabel: 'Donor details',
    saveChanges: 'Save changes',
    prNeedBlood: 'Need blood?', prRequestBlood: 'Request blood', prRequestBloodDesc: 'Share hospital and urgency — compatible donors get notified.',
    prInboxLabel: 'Response inbox', prAlertsMessages: 'Alerts & messages', prAlertsDesc: 'Donor requests, matches, and private chats.',
    prFindDonor: 'Find a donor', prBrowseDesc: 'Search verified blood donors near you by group and location.',
    prNoProfile: 'No donor profile yet', prNoProfileDesc: 'Register as a donor to appear in emergency searches and help save lives.',
    prRegisterDonor: 'Register as donor', prSignInH1: 'Sign in to see your profile.', prSignInDesc: 'Your donor details, alerts, and private chats appear here after sign-in.',
    yearsLabel: 'years',
    msgBtn: 'Message',
    composerToLabel: 'Message to',
    composerSubjectPlaceholder: 'Blood coordination request…',
    composerMsgPlaceholder: 'Introduce yourself and describe what you need. The donor will receive an email notification.',
    liveDataUnavailable: 'Live donor data is unavailable.',
    staleNotice: 'Showing your most recent cached donors while the network is unavailable.',
    noMatchingDonors: 'No matching donors are listed right now.',
    tryAnotherCity: 'Try another city or check again when the response network refreshes.',
    // shared
    savingLabel: 'Saving…', listeningLabel: 'Listening', readyLabel: 'Ready', confirmTitle: 'Please confirm', confirmSosBtn: 'Confirm SOS',
    familySendSos: 'Send family SOS', familySignInSosMsg: 'Sign in before using family SOS.', familySignInSendSos: 'Sign in before sending a family SOS.',
    familySosSent: 'SOS sent to your family circle.', familySosError: 'SOS could not be sent. Call local emergency services if danger is immediate.', inboxSignInBtn: 'Sign in',
    // messages / tickets
    msgEyebrow: 'LifeLink / messages', msgConversationsTitle: 'Conversations.', msgConversationsDesc: 'Your ticket-based messages with blood donors. Each conversation is private and tracked.',
    msgEmptyTitle: 'No conversations yet.', msgEmptyDesc: 'Go to Available donors and click Message on any donor card.', msgWithPrefix: 'With',
    msgLoadError: 'Conversation could not be loaded.', msgBackToMessages: '← Messages', msgThreadEmpty: 'No messages yet. Start the conversation below.',
    msgReplyPlaceholder: 'Write your reply… Donor will receive an email notification.', msgSending: 'Sending…', msgSendReply: 'Send reply', msgReplyError: 'Reply could not be sent.',
    // assistant
    aiNewChat: 'New chat', aiConversationsLabel: 'Conversations', aiNoConversations: 'No conversations yet', aiDeleteTitle: 'Delete',
    aiEmergencyTitle: 'Emergency guidance', aiEmergencyBody: 'For difficulty breathing, chest pain, or severe bleeding, call 1122 or visit the nearest emergency department immediately.',
    aiPrivacyNote: 'For your privacy, do not share your name, CNIC, phone number, or address in this chat.', aiMenuAria: 'Menu',
    aiTopbarName: 'LifeLink Health Assistant', aiTopbarSub: 'General guidance only · not a diagnosis',
    aiWelcomeBody: 'Describe your symptoms in English, Urdu, or any language you prefer.\nI can provide general health guidance, but not a medical diagnosis.',
    aiChip1: 'Fever and headache', aiChip2: 'Arm pain', aiChip3: 'Blood donation', aiChip4: 'Chest pain', aiChip5: 'Child with fever', aiChip6: 'Blood sugar management',
    aiChip1Prompt: 'I have a fever and headache, what should I do?', aiChip2Prompt: 'My left arm hurts, is this serious?', aiChip3Prompt: 'What are the requirements to donate blood?', aiChip4Prompt: 'I have chest pain, what should I do?', aiChip5Prompt: 'My child has a fever, what should I do at home?', aiChip6Prompt: 'Give me tips to control sugar (diabetes)',
    aiInputPlaceholder: 'Describe a symptom or ask a health question…', aiSendTitle: 'Send (Enter)',
    aiDisclaimer: 'LifeLink Health Assistant · General information only · Consult a qualified medical professional · Emergency: 1122',
    aiErrorMessage: 'The assistant is currently unavailable. If your symptoms are serious, contact a medical professional or emergency service immediately.',
    // hospitals
    hospEyebrow: 'LifeLink / care directory', hospH1: 'Hospitals, without the guesswork.', hospLead: 'See emergency desks, blood-bank capacity, and the last reported update before you travel.',
    hospLiveNote: 'Freshness checked live', hospCacheNote: 'Read-only cache', hospSearchLabel: 'Search hospitals', hospSearchPlaceholder: 'Name, city, or area', hospRefreshBtn: 'Refresh directory',
    hospLoadError: 'The hospital directory could not be loaded.', hospEmptyTitle: 'No facilities match that search.', hospEmptyDesc: 'Try a city or use the full directory.',
    hospLastReported: 'Last reported', hospEmergencyDesk: 'Emergency desk', hospContactFacility: 'Contact facility', hospBedCapacity: 'Bed capacity', hospNotReported: 'Not reported',
    hospAvailableSuffix: 'available', hospOxygen: 'Oxygen', hospCheckBeforeTravel: 'Check before travel',
    hospCapacityNotReported: 'Capacity not reported', hospCapacityAvailable: 'Capacity available', hospCapacityLimited: 'Capacity limited',
    hospGetDirections: 'Get directions', hospCallDesk: 'Call desk', hospMarkUnavailable: 'Mark unavailable', hospMarkAvailable: 'Mark available', hospSignInUpdate: 'Sign in to update',
    hospDefaultName: 'Hospital', hospDefaultAddress: 'Address not provided', hospUpdateError: 'Availability could not be updated. Please try again.', hospDefaultCity: 'Pakistan',
    // elder care
    elderEyebrow: 'LifeLink / elder care', elderH1: 'A gentler medicine routine.', elderLead: 'Large, clear steps for the person taking the medicine and the family member checking in.',
    elderToday: 'Today', elderOfWord: 'of', elderDosesMarked: 'doses marked taken', elderSignInNotice: 'Sign in to load your private medicine schedule and save progress.',
    elderLoadError: 'Your medicine schedule could not be loaded.', elderOfflineNotice: 'You are offline. This is the cached schedule from this device; taken updates will need a connection.',
    elderEmptyTitle: 'No medicine reminders yet.', elderEmptyDesc: 'Add the next medicine below so the whole circle knows the plan.', elderSetTime: 'Set time',
    elderTakenLabel: 'Taken', elderMarkTaken: 'Mark taken', elderMarkTakenDose: 'Mark dose taken', elderDosesTodayLabel: 'doses today', elderVoiceSafety: 'Voice-ready safety', elderNeedHelp: 'Need help now?',
    elderMedNote: 'Remember your medicine time', elderFamilyNotifyNote: 'Notify family for help', elderTakenSmall: 'Done today', elderPendingSmall: 'Pending', elderRemoveBtn: 'Remove', elderRemoveConfirmTitle: 'Remove reminder?', elderRemoveConfirmBody: 'This medicine reminder and its history will be permanently deleted.', elderRemoveConfirmBtn: 'Yes, remove',
    elderSosDesc: 'Say "SOS" or use the button. LifeLink will ask for confirmation before sending an alert to your family circle.',
    elderListeningSos: 'Listening for SOS…', elderActivateSos: 'Activate voice SOS', elderBuildPlan: 'Build the plan', elderAddReminder: 'Add a reminder',
    elderAddReminderDesc: 'Use the name written on the prescription and a simple time.', elderSignInHint: 'Sign in to save reminders and track doses.',
    elderMedName: 'Medicine name', elderDosage: 'Dosage', elderDosagePlaceholder: '1 tablet', elderFrequency: 'Frequency',
    elderFreqDaily: 'Daily', elderFreqTwice: 'Twice daily', elderFreqWeekly: 'Weekly', elderFreqAsNeeded: 'As needed', elderTime: 'Time',
    elderAdding: 'Adding…', elderAddReminderBtn: 'Add reminder', elderSosConfirmTitle: 'Send a family SOS?',
    elderSosConfirmBody: 'This will notify your LifeLink family circle. Use emergency services immediately if there is danger or a serious medical symptom.',
    elderValidationMsg: 'Add a name, dosage, and time.', elderSignInSaveMsg: 'Sign in to save a medicine schedule.', elderSaveError: 'The reminder could not be saved. Please try again.',
    elderSignInTakenMsg: 'Sign in to record a taken dose.', elderTakenError: 'This dose could not be recorded. Please try again.',
    elderNoSosPhrase: 'No SOS phrase was heard. Please try again or use the confirmation button.',
    // family
    familyEyebrow: 'LifeLink / family circle', familyH1: 'The people who answer.', familyLead: 'Choose who receives alerts, what you share, and when a group call should take over.',
    familyCircleMembers: 'circle members', familyLoadError: 'Your family circle could not be loaded.', familySignInNotice: 'Sign in to load your private family circle and send alerts.',
    familyDefaultMemberName: 'Family member', familyDefaultRelation: 'Trusted relation',
    familyYourCircle: 'Your circle', familyPrivateDefault: 'Private by default', familyStartTrusted: 'Start with one trusted person',
    familyEmptyTitle: 'No family members yet.', familyEmptyDesc: 'Invite someone you trust to receive a safety alert.', familyReadyAlerts: 'Ready to receive alerts',
    familyHandoffBtn: 'Hand off call', familyHandingOff: 'Handing off…', familyAllowLocation: 'Allow location',
    familyLocationControls: 'Location controls', familyShareNeeded: 'Share only what is needed.',
    familyLocationDesc: 'Your live location is off until you choose to share it. This setting applies to new SOS alerts.',
    familyLocationOn: 'Location sharing is on', familyLocationOff: 'Location sharing is off',
    familyLocationOnDesc: 'Your circle can see where to find you during an alert.', familyLocationOffDesc: 'SOS will not include your live location.',
    familyRecentAlerts: 'Recent alerts', familyNoAlerts: 'No alerts in this circle yet.', familyAlertFallback: 'Family alert', familyRecently: 'Recently',
    familyGrowCircle: 'Grow the circle', familyInviteTitle: 'Invite a trusted relation.', familyInviteDesc: 'They will receive an emergency alert email whenever you trigger a family SOS.',
    familySignInActions: 'Sign in to invite, call, or send family alerts.', familyNameLabel: 'Name', familyRelation: 'Relation',
    familyRelParent: 'Parent', familyRelSibling: 'Sibling', familyRelSpouse: 'Spouse', familyRelFriend: 'Friend', familyRelCaregiver: 'Caregiver',
    familyEmailLabel: 'Email', familyEmailPlaceholder: 'name@example.com', familySendingInvite: 'Sending…', familySendInviteBtn: 'Send invite',
    familySosConfirmTitle: 'Send an alert to your circle?', familySosWithLocation: 'Your SOS will include your live location.',
    familySosWithoutLocation: 'Your SOS will not include your live location.', familyRespondNote: 'Your family can respond through LifeLink.',
    familySignInInvite: 'Sign in to invite a family member.', familyInviteSent: 'Invitation email sent.', familyInviteError: 'The invitation could not be sent. Please try again.',
    familySignInLocation: 'Sign in to update location permissions.', familyLocationError: 'Location permission could not be updated.',
    familySignInHandoff: 'Sign in before handing off a group call.', familyHandoffSentPrefix: 'Group call handoff sent to', familyHandoffError: 'The group call handoff could not be sent.',
    familyLocationDenied: 'Location access was denied, so the SOS was not sent with location.',
    // offline
    offEyebrow: 'LifeLink / device readiness', offH1: 'When the signal goes quiet.', offLead: 'Keep the essentials visible, know what is cached, and reconnect before making a sensitive change.',
    offOnline: 'You are online', offOffline: 'You are offline', offOnlineDesc: 'Live actions are available.', offOfflineDesc: 'Read-only cached care is available.',
    offDonorCache: 'Donor cache', offDonorSingular: 'donor', offDonorPlural: 'donors', offDonorCacheDesc: 'Most recent donor cards saved on this device.', offViewDonors: 'View donors',
    offMedicineCache: 'Medicine cache', offReminderSingular: 'reminder', offReminderPlural: 'reminders', offMedicineCacheDesc: 'Cached medicine schedule, including taken state.', offOpenSchedule: 'Open schedule',
    offBeforeTravel: 'Before you travel', offPlanH2: 'A small plan prevents a hard moment.',
    offStep1Title: 'Open the latest schedule', offStep1Desc: 'Confirm dose times from the medicine cache.',
    offStep2Title: 'Save a hospital route', offStep2Desc: 'Directions need a connection, so open them before leaving.',
    offStep3Title: 'Reconnect for sensitive actions', offStep3Desc: 'SOS, invitations, availability, and taken updates are sent only through the secure server.',
    offPrivacyTitle: 'Privacy on this device', offPrivacyH2: 'Cached data stays local.',
    offPrivacyDesc: 'LifeLink stores donor cards and medicine reminders in this browser so the care plan remains useful without a signal. Clear this browser to remove the cache.',
    offClearCache: 'Clear local cache', offClearedMsg: 'Local donor and medicine caches cleared.',
    // notifications / inbox
    inboxEyebrow: 'LifeLink / response inbox', inboxH1: 'Alerts, matches, and messages.',
    inboxLead: 'Donors see requests here. Requesters see accepted matches and new private chat messages here.',
    inboxOpenChats: 'Open private chats', inboxDonorAlerts: 'Donor alerts', inboxRequestsMatch: 'Requests that match you', inboxUnitsSuffix: 'unit(s)',
    inboxAccept: 'Accept & chat', inboxDecline: 'Not available', inboxNoAlerts: 'No donor alerts right now. LifeLink will notify you when a compatible request arrives.',
    inboxAppNotifs: 'In-app notifications', inboxKeepClose: 'Keep the important moments close.', inboxMarkRead: 'Mark read', inboxNoNotifs: 'No notifications yet.',
    inboxSignInH1: 'Sign in to see alerts.', inboxSignInDesc: 'Accepted matches, donor requests, and new chat messages appear here.',
    inboxLoadError: 'Notifications are temporarily unavailable.', inboxRespondError: 'This response could not be saved.',
    // match rooms
    roomsEyebrow: 'LifeLink / private care rooms', roomsH1: 'Coordinate calmly.', roomsLead: 'Only accepted donor-requester matches can enter a private chat room.',
    roomsBackAlerts: 'Back to alerts', roomsPrivateMatch: 'Private match', roomsOpenChat: 'Open chat',
    roomsEmpty: 'No private match room yet. Accept a donor alert or wait for a requester to accept your response.',
    roomsAccessEyebrow: 'LifeLink / private chat', roomsSignInH1: 'Sign in to open chats.',
    roomChatBackLink: 'Private care rooms', roomChatDefaultTitle: 'Private match chat', roomChatAlertsBtn: 'Alerts', roomChatYou: 'You',
    roomChatEmpty: 'No messages yet. Confirm the hospital details and coordinate safely.', roomChatPlaceholder: 'Write a clear, respectful message…',
    roomChatSend: 'Send', roomChatSignInH1: 'Sign in to open this room.', roomChatSendError: 'Message could not be sent.',
  },
  ur: {
    find: 'خون تلاش کریں', request: 'خون کی درخواست', assistant: 'صحت AI', signIn: 'سائن اِن / لاگ اِن',
    eyebrow: 'پاکستان / رسپانس نیٹ ورک', hero: 'اچھے لوگ، صحیح وقت۔', description: 'LifeLink ہنگامی حالات میں خاندانوں کو موزوں خون کے عطیہ کنندگان اور واضح اگلے اقدامات سے جوڑتا ہے۔',
    browse: 'دستیاب عطیہ کنندگان', start: 'درخواست شروع کریں', donors: 'دستیاب عطیہ کنندگان', requests: 'فعال درخواستیں',
    viewAll: 'سب دیکھیں', privacy: 'عوامی رابطے کی معلومات محفوظ میچ تک چھپی رہتی ہیں۔',
    askTitle: 'احتیاط سے پوچھیں، واضح سمجھیں۔', askDescription: 'اپنی صحت کی پریشانی اپنی زبان میں بیان کریں۔ یہ معاون صرف عمومی معلومات دیتا ہے اور ڈاکٹر سے مشورے کا کہتا ہے۔',
    send: 'معاون سے پوچھیں', placeholder: 'مثال: کیلا کھانے کے بعد پیٹ میں درد اور گیس ہو رہی ہے…', doctor: 'ہمیشہ مستند ڈاکٹر سے مشورہ کریں۔ یہ معاون تشخیص یا دوا تجویز نہیں کرتا۔',
    loading: 'لائیو ڈیٹا لوڈ ہو رہا ہے…', unavailable: 'لائیو ڈیٹا فی الحال دستیاب نہیں۔ دوبارہ کوشش کریں۔', noDonors: 'اس وقت کوئی موزوں عطیہ کنندہ نہیں ملا۔', noRequests: 'اس وقت خون کی کوئی فعال درخواست نہیں۔',
    navDonors: 'عطیہ کنندگان', navHospitals: 'ہسپتال', navElderCare: 'بزرگ نگہداشت', navFamily: 'خاندان', navMessages: 'پیغامات', navAdmin: 'ایڈمن',
    onlineStatus: 'آن لائن', offlineStatus: 'آف لائن',
    notifications: 'اطلاعات', markAllRead: 'سب پڑھا ہوا نشان کریں', allCaughtUp: 'آپ نے سب پڑھ لیا ✓', viewAllAlerts: 'تمام اطلاعات دیکھیں →',
    footerBrand: 'LifeLink خون ہنگامی', footerTag: 'پاکستان کے لیے رازداری اول نگہداشت', offlinePlan: 'آف لائن نگہداشت منصوبہ',
    heroPill: 'پاکستان رسپانس نیٹ ورک — لائیو', heroH1a: 'ایک جان بچائیں۔', heroH1b: 'ابھی۔',
    heroLead: 'LifeLink منٹوں میں خاندانوں کو موافق خون کے عطیہ کنندگان سے جوڑتا ہے — ہر قدم پر رازداری اور وقار کے ساتھ۔',
    browseDonors: 'عطیہ کنندگان دیکھیں', heroTrust: '4,800+ عطیہ کنندگان نے 18 شہروں میں اعتماد کیا', trustedBy: 'اعتماد کرتے ہیں', donorsCount: 'عطیہ کنندگان', citiesCount: 'شہر', responseCount: 'رسپانس', privateCount: 'نجی',
    networkLive: 'لائیو — پاکستان', networkUptime: 'نیٹ ورک 24/7 آن لائن',
    f1Title: 'اگلا محفوظ قدم تلاش کریں', f1Body: 'بلڈ گروپ، دستیابی، اہلیت اور مقام ایک جگہ واضح رہتے ہیں۔',
    f2Title: 'پورے دائرے کی نگہداشت', f2Body: 'دباؤ میں دوائیں، خاندانی انتباہ، ہسپتال اور کال قریب رکھیں۔',
    f3Title: 'ڈیزائن سے رازداری',
    card1Label: '01 / ہسپتال', card1Title: 'جانیں کہ نگہداشت کہاں تیار ہے۔', card1Body: 'ہنگامی صلاحیت کا موازنہ کریں، صحیح ڈیسک کو کال کریں اور راستہ دیکھیں۔', card1Link: 'ڈائریکٹری کھولیں →',
    card2Label: '02 / بزرگ نگہداشت', card2Title: 'ہر خوراک آسان کریں۔', card2Body: 'سادہ یادہانی، خوراک ٹریکنگ اور آواز معاون SOS۔', card2Link: 'دوا منصوبہ کھولیں →',
    card3Label: '03 / خاندانی حلقہ', card3Title: 'اپنے لوگوں کو قریب رکھیں۔', card3Body: 'صحیح مقام کا اشارہ بھیجیں، الرٹ بھیجیں، گروپ کال منتقل کریں۔', card3Link: 'خاندانی حلقہ کھولیں →',
    offlineReady: 'آف لائن تیار', offlineTitle: 'نگہداشت کمزور سگنل پر بھی نہیں رکتی۔', offlineBody: 'عطیہ کنندگان اور دوا کا ڈیٹا اس ڈیوائس پر دستیاب رہ سکتا ہے۔', viewOffline: 'آف لائن پینل دیکھیں',
    careNetwork: 'نگہداشت نیٹ ورک', siShowEyebrow: 'پاکستان / نگہداشت نیٹ ورک', siShowH1: 'اچھی نگہداشت صحیح رابطے سے شروع ہوتی ہے۔',
    siShowP: 'خون تلاش کرنے، خاندان کی مدد اور ہر اہم لمحے میں اگلا محفوظ قدم اٹھانے کا پرسکون طریقہ۔',
    siFeat1Title: 'عطیہ کنندہ تلاش کریں', siFeat1Sub: 'تصدیق شدہ، موافق میچ', siFeat2Title: 'مل کر نگہداشت', siFeat2Sub: 'دوائیں، ہسپتال، خاندان',
    siPrivate: 'ڈیزائن سے نجی', siAvailable: 'جب ضرورت ہو دستیاب',
    siPanelEyebrow: 'خوش آمدید', siBack: 'ہوم پر واپس', siH2: 'LifeLink میں سائن اِن کریں۔', siP: 'اپنے خون اور نگہداشت ڈیش بورڈ پر جائیں۔',
    siTrust: 'آپ کا اکاؤنٹ آپ کے نگہداشت حلقے کو ایک محفوظ جگہ رکھتا ہے۔',
    suShowEyebrow: 'رسپانس نیٹ ورک میں شامل ہوں', suShowH1: 'آپ کی وجہ سے کوئی وقت پر مدد پا سکتا ہے۔',
    suShowP: 'خون کا عطیہ دینے، مدد مانگنے اور اپنے لوگوں کو قریب رکھنے کے لیے ایک محفوظ پروفائل بنائیں۔',
    suFeat1Title: 'اعتماد سے عطیہ دیں', suFeat1Sub: 'اہلیت واضح رہتی ہے', suFeat2Title: 'نگہداشت قریب رکھیں', suFeat2Sub: 'خاندان اور دوا کی مدد',
    suPrivate: 'ڈیزائن سے نجی', suFor: 'پاکستان کے لیے بنایا گیا',
    suPanelEyebrow: 'نئے ہیں؟', suBack: 'ہوم پر واپس', suH2: 'اپنا LifeLink اکاؤنٹ بنائیں۔', suP: 'اپنے حلقے کے لیے ایک محفوظ، پرسکون نگہداشت نیٹ ورک میں شامل ہوں۔',
    suTrust: 'آپ کا پروفائل محفوظ اور آپ کے کنٹرول میں رہتا ہے۔',
    dbEyebrow: 'LifeLink / ڈیش بورڈ', welcomeBack: 'خوش آمدید،', dbSub: 'آپ کا خون کا عطیہ کنندہ نیٹ ورک — پاکستان بھر میں لائیو۔',
    reqBloodBtn: 'خون کی درخواست', browseDonorsBtn: 'عطیہ کنندگان دیکھیں', messagesBtn: 'پیغامات',
    bloodGroupLabel: 'بلڈ گروپ', requestsRespondedLabel: 'جواب دی گئی درخواستیں', livesImpactedLabel: 'جانیں متاثر', cityLabel: 'شہر',
    donorStatusTitle: 'عطیہ کنندہ کی حیثیت', notRegistered: 'ابھی تک عطیہ کنندہ کے طور پر رجسٹرڈ نہیں۔', registerNow: 'ابھی رجسٹر کریں',
    availableEmergency: 'ہنگامی کے لیے دستیاب', onStandby: 'اسٹینڈ بائی پر', manageProfile: 'پروفائل منظم کریں →',
    activeMatchesTitle: 'فعال میچ', noActiveMatches: 'ابھی کوئی فعال میچ روم نہیں۔', createRequest: 'درخواست بنائیں', matchRoomLabel: 'میچ روم',
    recentAlertsTitle: 'حالیہ اطلاعات', seeAll: 'سب دیکھیں →', allCaughtUpAlerts: 'آپ کی تمام اطلاعات پڑھ لی گئی ہیں۔',
    hospitalsLabel: 'ہسپتال', hospitalsDesc: 'اپنے پاس ہنگامی نگہداشت تلاش کریں',
    elderCareLabel: 'بزرگ نگہداشت', elderCareDesc: 'دوا یادہانی اور SOS',
    familyCircleLabel: 'خاندانی حلقہ', familyCircleDesc: 'اپنے لوگوں کو قریب رکھیں',
    healthAILabel: 'صحت AI', healthAIDesc: 'اہلیت اور علامات کے بارے میں پوچھیں',
    signInDash: 'ڈیش بورڈ دیکھنے کے لیے سائن اِن کریں۔', signInDashBody: 'آپ کی عطیہ کنندہ حیثیت، میچ اور اطلاعات یہاں دکھائی دیتی ہیں۔',
    donateTitle: 'اعتماد سے عطیہ دیں۔', donateSubtitle: 'خود اسکرین کریں، اپنے عطیہ کنندہ کی تفصیلات شیئر کریں اور انتخاب کریں کب جواب دے سکتے ہیں۔',
    stepScreen: 'اسکرین', stepProfile: 'پروفائل', stepReady: 'تیار',
    step1Title: 'مرحلہ ۱ / فوری اہلیت چیک', step1Desc: 'یہ صرف رہنمائی ہے؛ تربیت یافتہ بلڈ بینک عملہ حتمی فیصلہ کرتا ہے۔',
    ageLabel: 'عمر', lastDonationLabel: 'آخری عطیہ کی تاریخ', healthyCheck: 'میں آج ٹھیک ہوں اور کوئی فعال بیماری نہیں ہے',
    checkingElig: 'اہلیت چیک ہو رہی ہے…', continueSafely: 'محفوظ طریقے سے جاری رکھیں',
    step2Title: 'مرحلہ ۲ / عطیہ کنندہ پروفائل', step2Desc: 'رابطے کی تفصیلات قبول شدہ میچ روم تک محفوظ رہتی ہیں۔',
    fullNameLabel: 'پورا نام', provinceLabel: 'صوبہ', areaLabel: 'علاقہ', phoneLabel: 'فون', prefContactLabel: 'پسندیدہ رابطہ',
    availCheck: 'میں ہنگامی درخواستوں کا جواب دے سکتا ہوں',
    creatingProfile: 'پروفائل بن رہا ہے…', createDonorProfile: 'عطیہ کنندہ پروفائل بنائیں',
    readyToHelp: 'آپ مدد کے لیے تیار ہیں۔', openMyProfile: 'میرا پروفائل کھولیں', viewAlertsBtn: 'اطلاعات دیکھیں',
    beforeDonate: 'عطیہ دینے سے پہلے', donateTip1: 'پانی پئیں اور آرام کریں۔', donateTip2: 'شناختی دستاویز لے کر آئیں۔',
    donateTip3: 'تربیت یافتہ عملہ اہلیت کی تصدیق کرے گا۔', donateTip4: 'عوامی چیٹ میں حساس تفصیلات نہ دیں۔',
    signInToRegister: 'رجسٹر کرنے سے پہلے سائن اِن کریں۔', signInToRegisterDesc: 'ہر عطیہ کنندہ پروفائل ایک محفوظ اکاؤنٹ سے جڑا ہوتا ہے۔',
    requestTitle: 'صحیح مدد کی درخواست کریں۔', requestDesc: 'تفصیلات شیئر کریں — ہم آپ کے شہر میں موافق، دستیاب عطیہ کنندگان فوراً تلاش کریں گے۔',
    privateMatching: 'نجی میچنگ',
    stepDetails: 'تفصیلات', stepMatch: 'میچ', stepChat: 'چیٹ',
    patientDetails: 'مریض کی تفصیلات', patientDetailsDesc: 'صرف وہ معلومات شیئر کریں جو عطیہ کنندہ کو عمل کرنے کے لیے چاہیے۔ رابطے کی معلومات رابطے تک نجی رہتی ہیں۔',
    patientNameLabel: 'مریض کا نام', unitsNeeded: 'درکار یونٹ', emergencyLevelLabel: 'ہنگامی سطح',
    hospitalNameLabel: 'ہسپتال کا نام', areaOrSector: 'علاقہ / سیکٹر', requiredByLabel: 'کب تک درکار ہے', dateTimeHint: 'مستقبل کی تاریخ اور وقت منتخب کریں۔',
    attendantName: 'ہمراہی کا نام', attendantPhone: 'ہمراہی کا فون', additionalNotes: 'اضافی نوٹس', optionalLabel: '(اختیاری)',
    findDonors: 'موافق عطیہ کنندگان تلاش کریں →', searchingDonors: 'موافق عطیہ کنندگان تلاش ہو رہے ہیں…',
    whatHappensNext: 'آگے کیا ہوگا؟',
    nextStep1: 'LifeLink آپ کے شہر میں موافق، دستیاب عطیہ کنندگان تلاش کرتا ہے۔',
    nextStep2: 'آپ ایک عطیہ کنندہ کا انتخاب کریں اور ایک نجی پیغام کھولیں۔',
    nextStep3: 'عطیہ کنندہ کو فوری ای میل اطلاع ملتی ہے۔',
    nextStep4: 'محفوظ طریقے سے رابطہ کریں — خون دینے سے پہلے ہسپتال بلڈ بینک میں تصدیق کریں۔',
    criticalRequest: '⚠ نازک درخواست',
    criticalDesc: 'جان لیوا ہنگامی حالات میں اپنے شہر کے بلڈ بینک اور ہسپتال کے ہنگامی ڈیسک کو بھی براہ راست کال کریں۔',
    editDetails: 'تفصیلات ترمیم کریں', availableLabel: 'دستیاب', standbyLabel: 'اسٹینڈ بائی',
    signInReq: 'خون کی درخواست کے لیے سائن اِن کریں۔', signInReqDesc: 'آپ کی درخواست اور عطیہ کنندہ چیٹ ایک محفوظ اکاؤنٹ سے جڑی ہونی چاہیے۔',
    donorsPageDesc: 'بلڈ گروپ اور شہر کے حساب سے موافق عطیہ کنندہ کارڈ دیکھیں۔ رابطے کی نجی تفصیلات میچ قبول ہونے تک محفوظ رہتی ہیں۔',
    liveDirectory: 'لائیو ڈائریکٹری', deviceCache: 'ڈیوائس کیش',
    cancelBtn: 'منسوخ', messageToLabel: 'پیغام بھیجیں', subjectLabel: 'موضوع', messageLabel: 'پیغام', sendingBtn: 'بھیجا جا رہا ہے…', sendMessageBtn: 'پیغام بھیجیں',
    requestsPageDesc: 'فعال درخواستیں ہسپتال اور فوریت کے تناظر کے ساتھ دکھائی دیتی ہیں۔ سائن اِن کے بعد درخواست بنائیں تاکہ میچنگ محفوظ رہے۔',
    tryAgain: 'دوبارہ کوشش کریں',
    requestsEyebrow: 'LifeLink / فوری ضرورت', noRequestsDesc: 'جب کوئی خاندان درخواست جمع کرائے گا تو فوری درخواستیں یہاں ظاہر ہوں گی۔',
    unitSingle: 'یونٹ درکار', unitPlural: 'یونٹ درکار', requiredByPrefix: 'درکار', openBtn: 'کھولیں',
    donorDetailsLabel: 'عطیہ کنندہ کی تفصیلات',
    saveChanges: 'تبدیلیاں محفوظ کریں',
    prNeedBlood: 'خون چاہیے؟', prRequestBlood: 'خون کی درخواست', prRequestBloodDesc: 'ہسپتال اور فوریت شیئر کریں — موافق عطیہ کنندگان کو اطلاع ملے گی۔',
    prInboxLabel: 'رسپانس انباکس', prAlertsMessages: 'الرٹس اور پیغامات', prAlertsDesc: 'عطیہ کنندہ کی درخواستیں، میچز، اور نجی چیٹس۔',
    prFindDonor: 'عطیہ کنندہ تلاش کریں', prBrowseDesc: 'قریب کے تصدیق شدہ خون عطیہ کنندگان کو گروپ اور مقام کے حساب سے تلاش کریں۔',
    prNoProfile: 'ابھی کوئی عطیہ کنندہ پروفائل نہیں', prNoProfileDesc: 'ہنگامی تلاش میں ظاہر ہونے اور جانیں بچانے کے لیے عطیہ کنندہ کے طور پر رجسٹر کریں۔',
    prRegisterDonor: 'عطیہ کنندہ کے طور پر رجسٹر کریں', prSignInH1: 'اپنا پروفائل دیکھنے کے لیے سائن اِن کریں۔', prSignInDesc: 'آپ کی عطیہ کنندہ تفصیلات، الرٹس، اور نجی چیٹس سائن اِن کے بعد یہاں ظاہر ہوں گی۔',
    donorsEyebrow: 'LifeLink / دریافت', yearsLabel: 'سال', msgBtn: 'پیغام',
    composerToLabel: 'پیغام بھیجیں', composerSubjectPlaceholder: 'خون کوآرڈینیشن درخواست…',
    composerMsgPlaceholder: 'اپنا تعارف کروائیں اور بتائیں آپ کو کیا ضرورت ہے۔ عطیہ کنندہ کو ای میل اطلاع ملے گی۔',
    liveDataUnavailable: 'لائیو ڈونر ڈیٹا دستیاب نہیں۔', staleNotice: 'نیٹ ورک غیر دستیاب ہونے کے دوران آپ کے حالیہ کیش عطیہ کنندگان دکھائے جا رہے ہیں۔',
    noMatchingDonors: 'ابھی کوئی موافق عطیہ کنندہ درج نہیں۔', tryAnotherCity: 'کوئی اور شہر آزمائیں یا جب نیٹ ورک تازہ ہو تب دوبارہ چیک کریں۔',
    savingLabel: 'محفوظ ہو رہا ہے…', listeningLabel: 'سن رہا ہے', readyLabel: 'تیار', confirmTitle: 'براہ کرم تصدیق کریں', confirmSosBtn: 'SOS کی تصدیق کریں',
    familySendSos: 'خاندانی SOS بھیجیں', familySignInSosMsg: 'خاندانی SOS استعمال کرنے سے پہلے سائن اِن کریں۔', familySignInSendSos: 'خاندانی SOS بھیجنے سے پہلے سائن اِن کریں۔',
    familySosSent: 'SOS آپ کے خاندانی حلقے کو بھیج دیا گیا۔', familySosError: 'SOS بھیجا نہیں جا سکا۔ اگر خطرہ فوری ہے تو مقامی ایمرجنسی سروسز کو کال کریں۔', inboxSignInBtn: 'سائن اِن',
    msgEyebrow: 'LifeLink / پیغامات', msgConversationsTitle: 'گفتگو۔', msgConversationsDesc: 'خون کے عطیہ کنندگان کے ساتھ آپ کے ٹکٹ پر مبنی پیغامات۔ ہر گفتگو نجی اور ٹریک شدہ ہے۔',
    msgEmptyTitle: 'ابھی کوئی گفتگو نہیں۔', msgEmptyDesc: 'دستیاب عطیہ کنندگان پر جائیں اور کسی بھی کارڈ پر پیغام پر کلک کریں۔', msgWithPrefix: 'ساتھ',
    msgLoadError: 'گفتگو لوڈ نہیں ہو سکی۔', msgBackToMessages: '← پیغامات', msgThreadEmpty: 'ابھی کوئی پیغام نہیں۔ نیچے گفتگو شروع کریں۔',
    msgReplyPlaceholder: 'اپنا جواب لکھیں… عطیہ کنندہ کو ای میل اطلاع ملے گی۔', msgSending: 'بھیجا جا رہا ہے…', msgSendReply: 'جواب بھیجیں', msgReplyError: 'جواب بھیجا نہیں جا سکا۔',
    aiNewChat: 'نئی چیٹ', aiConversationsLabel: 'گفتگوئیں', aiNoConversations: 'ابھی کوئی گفتگو نہیں', aiDeleteTitle: 'حذف کریں',
    aiEmergencyTitle: '🚨 ایمرجنسی؟', aiEmergencyBody: 'سانس لینے میں دشواری، سینے میں درد، شدید خون بہنا — 1122 پر کال کریں یا قریبی ہسپتال جائیں۔',
    aiPrivacyNote: '🔒 اس چیٹ میں نام، شناختی کارڈ، فون یا پتہ شیئر نہ کریں۔', aiMenuAria: 'مینو',
    aiTopbarName: 'LifeLink صحت معاون', aiTopbarSub: 'صرف عمومی رہنمائی · تشخیص نہیں',
    aiWelcomeBody: 'اپنی علامت بتائیں — اردو، انگریزی، یا کسی بھی زبان میں۔\nمیں محفوظ عمومی رہنمائی دوں گا۔ یہ تشخیص نہیں ہے۔',
    aiChip1: '🌡️ بخار اور سر درد', aiChip2: '💪 بازو میں درد', aiChip3: '🩸 خون کا عطیہ', aiChip4: '❤️ سینے میں درد', aiChip5: '👶 بچے کو بخار', aiChip6: '💉 شوگر کنٹرول',
    aiChip1Prompt: 'مجھے بخار ہے اور سر میں درد ہو رہا ہے، کیا کروں؟', aiChip2Prompt: 'بائیں بازو میں درد ہو رہا ہے، کیا یہ سنگین ہے؟', aiChip3Prompt: 'خون عطیہ کرنے کے لیے کیا تقاضے ہیں؟', aiChip4Prompt: 'سینے میں درد ہو رہا ہے، کیا کروں؟', aiChip5Prompt: 'بچے کو بخار ہے، گھر پر کیا کروں؟', aiChip6Prompt: 'شوگر (ذیابیطس) کنٹرول کرنے کے لیے تجاویز بتائیں',
    aiInputPlaceholder: 'علامت یا صحت کا سوال لکھیں… (اردو / انگریزی)', aiSendTitle: 'بھیجیں (Enter)',
    aiDisclaimer: 'LifeLink صحت AI · صرف عمومی معلومات · ہمیشہ مستند ڈاکٹر سے مشورہ کریں · ایمرجنسی: 1122',
    aiErrorMessage: 'معاون فی الحال دستیاب نہیں۔ اگر علامات شدید ہیں تو فوراً ڈاکٹر یا ایمرجنسی کیئر سے رابطہ کریں۔',
    hospEyebrow: 'LifeLink / نگہداشت ڈائریکٹری', hospH1: 'ہسپتال، بغیر اندازے کے۔', hospLead: 'سفر سے پہلے ایمرجنسی ڈیسک، بلڈ بینک کی صلاحیت، اور آخری اپ ڈیٹ دیکھیں۔',
    hospLiveNote: 'تازگی لائیو چیک کی گئی', hospCacheNote: 'صرف پڑھنے کے قابل کیش', hospSearchLabel: 'ہسپتال تلاش کریں', hospSearchPlaceholder: 'نام، شہر، یا علاقہ', hospRefreshBtn: 'ڈائریکٹری تازہ کریں',
    hospLoadError: 'ہسپتال ڈائریکٹری لوڈ نہیں ہو سکی۔', hospEmptyTitle: 'اس تلاش سے کوئی سہولت نہیں ملی۔', hospEmptyDesc: 'کوئی شہر آزمائیں یا مکمل ڈائریکٹری استعمال کریں۔',
    hospLastReported: 'آخری رپورٹ', hospEmergencyDesk: 'ایمرجنسی ڈیسک', hospContactFacility: 'سہولت سے رابطہ کریں', hospBedCapacity: 'بیڈ کی گنجائش', hospNotReported: 'رپورٹ نہیں ہوا',
    hospAvailableSuffix: 'دستیاب', hospOxygen: 'آکسیجن', hospCheckBeforeTravel: 'سفر سے پہلے چیک کریں',
    hospCapacityNotReported: 'گنجائش رپورٹ نہیں ہوئی', hospCapacityAvailable: 'گنجائش دستیاب', hospCapacityLimited: 'گنجائش محدود',
    hospGetDirections: 'راستہ دیکھیں', hospCallDesk: 'ڈیسک کو کال کریں', hospMarkUnavailable: 'غیر دستیاب نشان کریں', hospMarkAvailable: 'دستیاب نشان کریں', hospSignInUpdate: 'اپ ڈیٹ کے لیے سائن اِن کریں',
    hospDefaultName: 'ہسپتال', hospDefaultAddress: 'پتہ فراہم نہیں کیا گیا', hospUpdateError: 'دستیابی اپ ڈیٹ نہیں ہو سکی۔ دوبارہ کوشش کریں۔', hospDefaultCity: 'پاکستان',
    elderEyebrow: 'LifeLink / بزرگ نگہداشت', elderH1: 'دوا کا ایک نرم معمول۔', elderLead: 'دوا لینے والے شخص اور خیال رکھنے والے خاندان کے فرد کے لیے بڑے، واضح مراحل۔',
    elderToday: 'آج', elderOfWord: 'میں سے', elderDosesMarked: 'خوراکیں لی گئی نشان زد', elderSignInNotice: 'اپنا نجی دوا شیڈول لوڈ کرنے اور پیش رفت محفوظ کرنے کے لیے سائن اِن کریں۔',
    elderLoadError: 'آپ کا دوا شیڈول لوڈ نہیں ہو سکا۔', elderOfflineNotice: 'آپ آف لائن ہیں۔ یہ اس ڈیوائس کا کیش شدہ شیڈول ہے؛ لی گئی خوراک کی اپ ڈیٹ کے لیے کنکشن درکار ہوگا۔',
    elderEmptyTitle: 'ابھی کوئی دوا یاددہانی نہیں۔', elderEmptyDesc: 'نیچے اگلی دوا شامل کریں تاکہ پورا حلقہ منصوبہ جان سکے۔', elderSetTime: 'وقت مقرر کریں',
    elderTakenLabel: 'لی گئی', elderMarkTaken: 'لی گئی نشان کریں', elderMarkTakenDose: 'خوراک لی گئی نشان کریں', elderDosesTodayLabel: 'آج خوراکیں', elderRemoveBtn: 'حذف کریں', elderRemoveConfirmTitle: 'یاددہانی حذف کریں؟', elderRemoveConfirmBody: 'یہ دوا یاددہانی اور اس کی تاریخ مستقل حذف ہو جائے گی۔', elderRemoveConfirmBtn: 'ہاں، حذف کریں', elderVoiceSafety: 'آواز سے تیار حفاظت', elderNeedHelp: 'ابھی مدد چاہیے؟',
    elderMedNote: 'دوا کا وقت یاد رکھیں', elderFamilyNotifyNote: 'مدد کے لیے خاندان کو اطلاع دیں', elderTakenSmall: 'لے لی', elderPendingSmall: 'باقی',
    elderSosDesc: '"SOS" کہیں یا بٹن استعمال کریں۔ LifeLink آپ کے خاندانی حلقے کو الرٹ بھیجنے سے پہلے تصدیق مانگے گا۔',
    elderListeningSos: 'SOS سن رہا ہے…', elderActivateSos: 'آواز SOS فعال کریں', elderBuildPlan: 'منصوبہ بنائیں', elderAddReminder: 'یاددہانی شامل کریں',
    elderAddReminderDesc: 'نسخے پر لکھا نام اور سادہ وقت استعمال کریں۔', elderSignInHint: 'یاددہانیاں محفوظ کرنے اور خوراکیں ٹریک کرنے کے لیے سائن اِن کریں۔',
    elderMedName: 'دوا کا نام', elderDosage: 'خوراک', elderDosagePlaceholder: '1 گولی', elderFrequency: 'تکرار',
    elderFreqDaily: 'روزانہ', elderFreqTwice: 'دن میں دو بار', elderFreqWeekly: 'ہفتہ وار', elderFreqAsNeeded: 'ضرورت کے مطابق', elderTime: 'وقت',
    elderAdding: 'شامل ہو رہا ہے…', elderAddReminderBtn: 'یاددہانی شامل کریں', elderSosConfirmTitle: 'خاندانی SOS بھیجیں؟',
    elderSosConfirmBody: 'یہ آپ کے LifeLink خاندانی حلقے کو مطلع کرے گا۔ اگر خطرہ یا شدید علامت ہو تو فوراً ایمرجنسی سروسز استعمال کریں۔',
    elderValidationMsg: 'نام، خوراک، اور وقت شامل کریں۔', elderSignInSaveMsg: 'دوا شیڈول محفوظ کرنے کے لیے سائن اِن کریں۔', elderSaveError: 'یاددہانی محفوظ نہیں ہو سکی۔ دوبارہ کوشش کریں۔',
    elderSignInTakenMsg: 'لی گئی خوراک ریکارڈ کرنے کے لیے سائن اِن کریں۔', elderTakenError: 'یہ خوراک ریکارڈ نہیں ہو سکی۔ دوبارہ کوشش کریں۔',
    elderNoSosPhrase: 'کوئی SOS جملہ نہیں سنا گیا۔ دوبارہ کوشش کریں یا تصدیقی بٹن استعمال کریں۔',
    familyEyebrow: 'LifeLink / خاندانی حلقہ', familyH1: 'وہ لوگ جو جواب دیتے ہیں۔', familyLead: 'منتخب کریں کہ کون الرٹ وصول کرے، آپ کیا شیئر کرتے ہیں، اور کب گروپ کال سنبھالے۔',
    familyCircleMembers: 'حلقے کے افراد', familyLoadError: 'آپ کا خاندانی حلقہ لوڈ نہیں ہو سکا۔', familySignInNotice: 'اپنا نجی خاندانی حلقہ لوڈ کرنے اور الرٹ بھیجنے کے لیے سائن اِن کریں۔',
    familyDefaultMemberName: 'خاندان کا فرد', familyDefaultRelation: 'قابل اعتماد رشتہ',
    familyYourCircle: 'آپ کا حلقہ', familyPrivateDefault: 'بطور ڈیفالٹ نجی', familyStartTrusted: 'ایک قابل اعتماد شخص سے شروع کریں',
    familyEmptyTitle: 'ابھی کوئی خاندانی رکن نہیں۔', familyEmptyDesc: 'حفاظتی الرٹ وصول کرنے کے لیے کسی قابل اعتماد شخص کو مدعو کریں۔', familyReadyAlerts: 'الرٹ وصول کرنے کے لیے تیار',
    familyHandoffBtn: 'کال منتقل کریں', familyHandingOff: 'منتقل ہو رہی ہے…', familyAllowLocation: 'مقام کی اجازت دیں',
    familyLocationControls: 'مقام کے کنٹرولز', familyShareNeeded: 'صرف وہی شیئر کریں جو ضروری ہو۔',
    familyLocationDesc: 'آپ کی لائیو لوکیشن اس وقت تک بند ہے جب تک آپ شیئر کرنے کا انتخاب نہ کریں۔ یہ سیٹنگ نئے SOS الرٹس پر لاگو ہوتی ہے۔',
    familyLocationOn: 'لوکیشن شیئرنگ آن ہے', familyLocationOff: 'لوکیشن شیئرنگ آف ہے',
    familyLocationOnDesc: 'آپ کا حلقہ الرٹ کے دوران آپ کو تلاش کر سکے گا۔', familyLocationOffDesc: 'SOS میں آپ کی لائیو لوکیشن شامل نہیں ہوگی۔',
    familyRecentAlerts: 'حالیہ الرٹس', familyNoAlerts: 'اس حلقے میں ابھی کوئی الرٹ نہیں۔', familyAlertFallback: 'خاندانی الرٹ', familyRecently: 'حال ہی میں',
    familyGrowCircle: 'حلقہ بڑھائیں', familyInviteTitle: 'کسی قابل اعتماد رشتہ دار کو مدعو کریں۔', familyInviteDesc: 'جب بھی آپ خاندانی SOS بھیجیں گے انہیں ایمرجنسی الرٹ ای میل ملے گی۔',
    familySignInActions: 'مدعو کرنے، کال کرنے، یا خاندانی الرٹ بھیجنے کے لیے سائن اِن کریں۔', familyNameLabel: 'نام', familyRelation: 'رشتہ',
    familyRelParent: 'والدین', familyRelSibling: 'بہن بھائی', familyRelSpouse: 'شریک حیات', familyRelFriend: 'دوست', familyRelCaregiver: 'نگہداشت کرنے والا',
    familyEmailLabel: 'ای میل', familyEmailPlaceholder: 'name@example.com', familySendingInvite: 'بھیجا جا رہا ہے…', familySendInviteBtn: 'دعوت بھیجیں',
    familySosConfirmTitle: 'اپنے حلقے کو الرٹ بھیجیں؟', familySosWithLocation: 'آپ کے SOS میں آپ کی لائیو لوکیشن شامل ہوگی۔',
    familySosWithoutLocation: 'آپ کے SOS میں آپ کی لائیو لوکیشن شامل نہیں ہوگی۔', familyRespondNote: 'آپ کا خاندان LifeLink کے ذریعے جواب دے سکتا ہے۔',
    familySignInInvite: 'خاندانی رکن کو مدعو کرنے کے لیے سائن اِن کریں۔', familyInviteSent: 'دعوتی ای میل بھیج دی گئی۔', familyInviteError: 'دعوت بھیجی نہیں جا سکی۔ دوبارہ کوشش کریں۔',
    familySignInLocation: 'لوکیشن کی اجازتیں اپ ڈیٹ کرنے کے لیے سائن اِن کریں۔', familyLocationError: 'لوکیشن کی اجازت اپ ڈیٹ نہیں ہو سکی۔',
    familySignInHandoff: 'گروپ کال منتقل کرنے سے پہلے سائن اِن کریں۔', familyHandoffSentPrefix: 'گروپ کال منتقل بھیج دی گئی', familyHandoffError: 'گروپ کال منتقل نہیں کی جا سکی۔',
    familyLocationDenied: 'مقام تک رسائی مسترد کر دی گئی، اس لیے SOS مقام کے بغیر بھیجا گیا۔',
    offEyebrow: 'LifeLink / ڈیوائس تیاری', offH1: 'جب سگنل خاموش ہو جائے۔', offLead: 'ضروری چیزیں نظر میں رکھیں، جانیں کیا کیش ہوا ہے، اور حساس تبدیلی سے پہلے دوبارہ رابطہ کریں۔',
    offOnline: 'آپ آن لائن ہیں', offOffline: 'آپ آف لائن ہیں', offOnlineDesc: 'لائیو اقدامات دستیاب ہیں۔', offOfflineDesc: 'صرف پڑھنے کے قابل کیش شدہ نگہداشت دستیاب ہے۔',
    offDonorCache: 'عطیہ کنندہ کیش', offDonorSingular: 'عطیہ کنندہ', offDonorPlural: 'عطیہ کنندگان', offDonorCacheDesc: 'اس ڈیوائس پر محفوظ حالیہ عطیہ کنندہ کارڈز۔', offViewDonors: 'عطیہ کنندگان دیکھیں',
    offMedicineCache: 'دوا کیش', offReminderSingular: 'یاددہانی', offReminderPlural: 'یاددہانیاں', offMedicineCacheDesc: 'کیش شدہ دوا شیڈول، لی گئی حالت سمیت۔', offOpenSchedule: 'شیڈول کھولیں',
    offBeforeTravel: 'سفر سے پہلے', offPlanH2: 'ایک چھوٹا منصوبہ مشکل لمحہ روک دیتا ہے۔',
    offStep1Title: 'تازہ ترین شیڈول کھولیں', offStep1Desc: 'دوا کیش سے خوراک کے اوقات کی تصدیق کریں۔',
    offStep2Title: 'ہسپتال کا راستہ محفوظ کریں', offStep2Desc: 'راستوں کے لیے کنکشن درکار ہے، اس لیے نکلنے سے پہلے کھولیں۔',
    offStep3Title: 'حساس اقدامات کے لیے دوبارہ رابطہ کریں', offStep3Desc: 'SOS، دعوتیں، دستیابی، اور لی گئی خوراک کی اپ ڈیٹس صرف محفوظ سرور کے ذریعے بھیجی جاتی ہیں۔',
    offPrivacyTitle: 'اس ڈیوائس پر رازداری', offPrivacyH2: 'کیش شدہ ڈیٹا مقامی رہتا ہے۔',
    offPrivacyDesc: 'LifeLink عطیہ کنندہ کارڈز اور دوا یاددہانیاں اس براؤزر میں محفوظ کرتا ہے تاکہ سگنل کے بغیر بھی نگہداشت منصوبہ مفید رہے۔ کیش ہٹانے کے لیے یہ براؤزر صاف کریں۔',
    offClearCache: 'مقامی کیش صاف کریں', offClearedMsg: 'مقامی عطیہ کنندہ اور دوا کیش صاف کر دیے گئے۔',
    inboxEyebrow: 'LifeLink / رسپانس انباکس', inboxH1: 'الرٹس، میچز، اور پیغامات۔',
    inboxLead: 'عطیہ کنندگان یہاں درخواستیں دیکھتے ہیں۔ درخواست دہندگان یہاں قبول شدہ میچز اور نئے نجی چیٹ پیغامات دیکھتے ہیں۔',
    inboxOpenChats: 'نجی چیٹس کھولیں', inboxDonorAlerts: 'عطیہ کنندہ الرٹس', inboxRequestsMatch: 'درخواستیں جو آپ سے میل کھاتی ہیں', inboxUnitsSuffix: 'یونٹ',
    inboxAccept: 'قبول کریں اور چیٹ کریں', inboxDecline: 'دستیاب نہیں', inboxNoAlerts: 'ابھی کوئی عطیہ کنندہ الرٹ نہیں۔ موافق درخواست آنے پر LifeLink آپ کو مطلع کرے گا۔',
    inboxAppNotifs: 'ایپ کے اندر اطلاعات', inboxKeepClose: 'اہم لمحات کو قریب رکھیں۔', inboxMarkRead: 'پڑھا ہوا نشان کریں', inboxNoNotifs: 'ابھی کوئی اطلاع نہیں۔',
    inboxSignInH1: 'الرٹس دیکھنے کے لیے سائن اِن کریں۔', inboxSignInDesc: 'قبول شدہ میچز، عطیہ کنندہ کی درخواستیں، اور نئے چیٹ پیغامات یہاں ظاہر ہوں گے۔',
    inboxLoadError: 'اطلاعات فی الحال دستیاب نہیں۔', inboxRespondError: 'یہ جواب محفوظ نہیں ہو سکا۔',
    roomsEyebrow: 'LifeLink / نجی نگہداشت کمرے', roomsH1: 'اطمینان سے ہم آہنگی کریں۔', roomsLead: 'صرف قبول شدہ عطیہ کنندہ-درخواست دہندہ میچز نجی چیٹ روم میں داخل ہو سکتے ہیں۔',
    roomsBackAlerts: 'الرٹس پر واپس', roomsPrivateMatch: 'نجی میچ', roomsOpenChat: 'چیٹ کھولیں',
    roomsEmpty: 'ابھی کوئی نجی میچ روم نہیں۔ عطیہ کنندہ الرٹ قبول کریں یا درخواست دہندہ کے آپ کا جواب قبول کرنے کا انتظار کریں۔',
    roomsAccessEyebrow: 'LifeLink / نجی چیٹ', roomsSignInH1: 'چیٹس کھولنے کے لیے سائن اِن کریں۔',
    roomChatBackLink: 'نجی نگہداشت کمرے', roomChatDefaultTitle: 'نجی میچ چیٹ', roomChatAlertsBtn: 'الرٹس', roomChatYou: 'آپ',
    roomChatEmpty: 'ابھی تک کوئی پیغام نہیں۔ ہسپتال کی تفصیلات کی تصدیق کریں اور محفوظ طریقے سے ہم آہنگی کریں۔', roomChatPlaceholder: 'واضح، باادب پیغام لکھیں…',
    roomChatSend: 'بھیجیں', roomChatSignInH1: 'اس روم کو کھولنے کے لیے سائن اِن کریں۔', roomChatSendError: 'پیغام نہیں بھیجا جا سکا۔',
  },
  pa: {
    find: 'خون لبھیں', request: 'خون دی درخواست', assistant: 'صحت AI', signIn: 'سائن اِن / لاگ اِن',
    eyebrow: 'پاکستان / مدد نیٹ ورک', hero: 'چنگے لوک، صحیح ویلا۔', description: 'LifeLink ایمرجنسی وچ خاندانواں نوں مناسب خون دے عطیہ کرن والیاں نال جوڑدا اے۔',
    browse: 'دستیاب عطیہ کنندگان', start: 'درخواست شروع کرو', donors: 'دستیاب عطیہ کنندگان', requests: 'فعال درخواستاں',
    viewAll: 'سب ویکھو', privacy: 'محفوظ میچ تک رابطے دی معلومات لکی رہندی اے۔',
    askTitle: 'احتیاط نال پچھو، صاف سمجھو۔', askDescription: 'اپنی صحت دی گل اپنی زبان وچ دسو۔ معاون صرف عام معلومات دیندا اے۔',
    send: 'معاون نوں پچھو', placeholder: 'مثال: کیلا کھان توں بعد پیٹ درد تے گیس اے…', doctor: 'ہمیشہ مستند ڈاکٹر نال مشورہ کرو۔',
    loading: 'لائیو ڈیٹا لوڈ ہو ریا اے…', unavailable: 'لائیو ڈیٹا ہن دستیاب نہیں۔', noDonors: 'ہن کوئی موزوں عطیہ کنندہ نہیں۔', noRequests: 'ہن کوئی فعال درخواست نہیں۔',
    navDonors: 'عطیہ دین والے', navHospitals: 'ہسپتال', navElderCare: 'بزرگ دیکھ بھال', navFamily: 'خاندان', navMessages: 'سندیساں', navAdmin: 'ایڈمن',
    onlineStatus: 'آن لائن', offlineStatus: 'آف لائن',
    notifications: 'اطلاعاں', markAllRead: 'سب پڑھیاں ہویاں نشان کرو', allCaughtUp: 'سب پڑھ لیا ✓', viewAllAlerts: 'ساریاں اطلاعاں ویکھو →',
    footerBrand: 'LifeLink خون ہنگامی', footerTag: 'پاکستان لئی پرائیویسی اول کوآرڈینیشن', offlinePlan: 'آف لائن دیکھ بھال منصوبہ',
    heroPill: 'پاکستان رسپانس نیٹ ورک — لائیو', heroH1a: 'اک جان بچاؤ۔', heroH1b: 'ہنے۔',
    heroLead: 'LifeLink منٹاں وچ خاندانواں نوں موافق خون دے عطیہ کرن والیاں نال جوڑدا اے — ہر قدم تے پرائیویسی تے عزت نال۔',
    browseDonors: 'عطیہ کنندگان ویکھو', heroTrust: '4,800+ عطیہ دین والیاں نے 18 شہراں وچ بھروسہ کیتا', trustedBy: 'بھروسہ کردے ہن', donorsCount: 'عطیہ دین والے', citiesCount: 'شہر', responseCount: 'جواب', privateCount: 'نجی',
    networkLive: 'لائیو — پاکستان', networkUptime: 'نیٹ ورک 24/7 آن لائن',
    f1Title: 'اگلا محفوظ قدم لبھو', f1Body: 'بلڈ گروپ، دستیابی، اہلیت تے مقام اک تھاں واضح رہندے ہن۔',
    f2Title: 'پورے خاندان دی دیکھ بھال', f2Body: 'دباؤ وچ دوائیاں، خاندانی الرٹ، ہسپتال تے کالاں قریب رکھو۔',
    f3Title: 'ڈیزائن نال پرائیویسی',
    card1Label: '01 / ہسپتال', card1Title: 'جانو کہ نگہداشت کتھے تیار اے۔', card1Body: 'ہنگامی صلاحیت دا موازنہ کرو، صحیح ڈیسک نوں کال کرو تے راستہ کھولو۔', card1Link: 'ڈائریکٹری کھولو →',
    card2Label: '02 / بزرگ دیکھ بھال', card2Title: 'ہر خوراک آسان کرو۔', card2Body: 'سادہ یاد دہانی، خوراک ٹریکنگ تے آواز معاون SOS۔', card2Link: 'دوا منصوبہ کھولو →',
    card3Label: '03 / خاندانی حلقہ', card3Title: 'اپنے لوکاں نوں قریب رکھو۔', card3Body: 'صحیح مقام دا اشارہ بھیجو، الرٹ بھیجو، گروپ کال منتقل کرو۔', card3Link: 'خاندانی حلقہ کھولو →',
    offlineReady: 'آف لائن تیار', offlineTitle: 'نگہداشت کمزور سگنل تے وی نہیں رکدی۔', offlineBody: 'عطیہ دین والے تے دوا دا ڈیٹا اس ڈیوائس تے دستیاب رہ سکدا اے۔', viewOffline: 'آف لائن پینل ویکھو',
    careNetwork: 'نگہداشت نیٹ ورک', siShowEyebrow: 'پاکستان / نگہداشت نیٹ ورک', siShowH1: 'چنگی نگہداشت صحیح رابطے توں شروع ہوندی اے۔',
    siShowP: 'خون لبھن، خاندان دی مدد، تے ہر اہم ویلے اگلا محفوظ قدم چُکن دا پرسکون طریقہ۔',
    siFeat1Title: 'عطیہ دین والا لبھو', siFeat1Sub: 'تصدیق شدہ، موافق میچ', siFeat2Title: 'رل کے نگہداشت', siFeat2Sub: 'دوائیاں، ہسپتال، خاندان',
    siPrivate: 'ڈیزائن نال نجی', siAvailable: 'جدوں لوڑ ہووے دستیاب',
    siPanelEyebrow: 'جی آیاں نوں', siBack: 'ہوم تے واپس', siH2: 'LifeLink وچ سائن اِن کرو۔', siP: 'اپنے خون تے نگہداشت ڈیش بورڈ تے جاؤ۔',
    siTrust: 'تہاڈا اکاؤنٹ تہاڈے نگہداشت حلقے نوں اک محفوظ تھاں رکھدا اے۔',
    suShowEyebrow: 'رسپانس نیٹ ورک وچ شامل ہوو', suShowH1: 'تہاڈی وجہ توں کوئی ویلے تے مدد پا سکدا اے۔',
    suShowP: 'خون دا عطیہ دین، مدد منگن تے اپنے لوکاں نوں قریب رکھن لئی اک محفوظ پروفائل بناؤ۔',
    suFeat1Title: 'اعتماد نال عطیہ دیو', suFeat1Sub: 'اہلیت واضح رہندی اے', suFeat2Title: 'نگہداشت قریب رکھو', suFeat2Sub: 'خاندان تے دوا دی مدد',
    suPrivate: 'ڈیزائن نال نجی', suFor: 'پاکستان لئی بنایا گیا',
    suPanelEyebrow: 'نویں ہو؟', suBack: 'ہوم تے واپس', suH2: 'اپنا LifeLink اکاؤنٹ بناؤ۔', suP: 'اپنے حلقے لئی اک محفوظ، پرسکون نگہداشت نیٹ ورک وچ شامل ہوو۔',
    suTrust: 'تہاڈا پروفائل محفوظ تے تہاڈے کنٹرول وچ رہندا اے۔',
    dbEyebrow: 'LifeLink / ڈیش بورڈ', welcomeBack: 'جی آیاں نوں،', dbSub: 'تہاڈا خون دا عطیہ کنندہ نیٹ ورک — پاکستان بھر وچ لائیو۔',
    reqBloodBtn: 'خون دی درخواست', browseDonorsBtn: 'عطیہ دین والے ویکھو', messagesBtn: 'سندیساں',
    bloodGroupLabel: 'بلڈ گروپ', requestsRespondedLabel: 'جواب دتیاں درخواستاں', livesImpactedLabel: 'جانیں متاثر', cityLabel: 'شہر',
    donorStatusTitle: 'عطیہ دین والے دی حیثیت', notRegistered: 'ہنے تک عطیہ دین والے وجوں رجسٹرڈ نہیں۔', registerNow: 'ہنے رجسٹر کرو',
    availableEmergency: 'ہنگامی لئی دستیاب', onStandby: 'اسٹینڈ بائی تے', manageProfile: 'پروفائل منظم کرو →',
    activeMatchesTitle: 'فعال میچ', noActiveMatches: 'ہنے کوئی فعال میچ روم نہیں۔', createRequest: 'درخواست بناؤ', matchRoomLabel: 'میچ روم',
    recentAlertsTitle: 'حالیہ اطلاعاں', seeAll: 'سب ویکھو →', allCaughtUpAlerts: 'تہاڈیاں ساریاں اطلاعاں پڑھ لئیاں گئیاں ہن۔',
    hospitalsLabel: 'ہسپتال', hospitalsDesc: 'اپنے نیڑے ہنگامی نگہداشت لبھو',
    elderCareLabel: 'بزرگ دیکھ بھال', elderCareDesc: 'دوا یادہانی تے SOS',
    familyCircleLabel: 'خاندانی حلقہ', familyCircleDesc: 'اپنے لوکاں نوں قریب رکھو',
    healthAILabel: 'صحت AI', healthAIDesc: 'اہلیت تے علامات بارے پچھو',
    signInDash: 'ڈیش بورڈ ویکھن لئی سائن اِن کرو۔', signInDashBody: 'تہاڈی عطیہ دین والے دی حیثیت، میچ تے اطلاعاں ایتھے دکھائی دیندیاں ہن۔',
    donateTitle: 'اعتماد نال عطیہ دیو۔', donateSubtitle: 'خود اسکرین کرو، اپنے عطیہ دین والے دی تفصیل شیئر کرو تے انتخاب کرو کدوں جواب دے سکدے ہو۔',
    stepScreen: 'اسکرین', stepProfile: 'پروفائل', stepReady: 'تیار',
    step1Title: 'مرحلہ ۱ / فوری اہلیت چیک', step1Desc: 'ایہہ صرف رہنمائی اے؛ تربیت یافتہ بلڈ بینک عملہ حتمی فیصلہ کردا اے۔',
    ageLabel: 'عمر', lastDonationLabel: 'آخری عطیہ دی تاریخ', healthyCheck: 'میں اج ٹھیک ہاں تے کوئی فعال بیماری نہیں',
    checkingElig: 'اہلیت چیک ہو رہی اے…', continueSafely: 'محفوظ طریقے نال جاری رکھو',
    step2Title: 'مرحلہ ۲ / عطیہ دین والے دا پروفائل', step2Desc: 'رابطے دی تفصیلات قبول شدہ میچ روم تک محفوظ رہندیاں ہن۔',
    fullNameLabel: 'پورا ناں', provinceLabel: 'صوبہ', areaLabel: 'علاقہ', phoneLabel: 'فون', prefContactLabel: 'پسندیدہ رابطہ',
    availCheck: 'میں ہنگامی درخواستاں دا جواب دے سکدا ہاں',
    creatingProfile: 'پروفائل بن رہا اے…', createDonorProfile: 'عطیہ دین والے دا پروفائل بناؤ',
    readyToHelp: 'تسی مدد لئی تیار ہو۔', openMyProfile: 'میرا پروفائل کھولو', viewAlertsBtn: 'اطلاعاں ویکھو',
    beforeDonate: 'عطیہ دین توں پہلاں', donateTip1: 'پانی پیو تے آرام کرو۔', donateTip2: 'شناختی دستاویز لے کے آؤ۔',
    donateTip3: 'تربیت یافتہ عملہ اہلیت دی تصدیق کرے گا۔', donateTip4: 'عوامی چیٹ وچ حساس تفصیلات نہ دیو۔',
    signInToRegister: 'رجسٹر کرن توں پہلاں سائن اِن کرو۔', signInToRegisterDesc: 'ہر عطیہ دین والے دا پروفائل اک محفوظ اکاؤنٹ نال جڑیا ہوندا اے۔',
    requestTitle: 'صحیح مدد دی درخواست کرو۔', requestDesc: 'تفصیلات شیئر کرو — اسی تہاڈے شہر وچ موافق، دستیاب عطیہ دین والے فوراً لبھاں گے۔',
    privateMatching: 'نجی میچنگ', stepDetails: 'تفصیلات', stepMatch: 'میچ', stepChat: 'چیٹ',
    patientDetails: 'مریض دی تفصیلات', patientDetailsDesc: 'صرف اوہ معلومات شیئر کرو جو عطیہ دین والے نوں عمل کرن لئی چاہیدی اے۔',
    patientNameLabel: 'مریض دا ناں', unitsNeeded: 'درکار یونٹ', emergencyLevelLabel: 'ہنگامی سطح',
    hospitalNameLabel: 'ہسپتال دا ناں', areaOrSector: 'علاقہ / سیکٹر', requiredByLabel: 'کدوں تک چاہیدا اے', dateTimeHint: 'مستقبل دی تاریخ تے وقت چُنو۔',
    attendantName: 'ہمراہی دا ناں', attendantPhone: 'ہمراہی دا فون', additionalNotes: 'اضافی نوٹس', optionalLabel: '(اختیاری)',
    findDonors: 'موافق عطیہ دین والے لبھو →', searchingDonors: 'موافق عطیہ دین والے لبھے جا رہے ہن…',
    whatHappensNext: 'اگے کی ہووے گا؟',
    nextStep1: 'LifeLink تہاڈے شہر وچ موافق، دستیاب عطیہ دین والے لبھدا اے۔',
    nextStep2: 'تسی اک عطیہ دین والا چُنو تے اک نجی پیغام کھولو۔',
    nextStep3: 'عطیہ دین والے نوں فوری ای میل اطلاع ملدی اے۔',
    nextStep4: 'محفوظ طریقے نال رابطہ کرو — خون دین توں پہلاں ہسپتال بلڈ بینک وچ تصدیق کرو۔',
    criticalRequest: '⚠ نازک درخواست', criticalDesc: 'جان لیوا ہنگامی وچ اپنے شہر دے بلڈ بینک تے ہسپتال ایمرجنسی ڈیسک نوں سدھا کال کرو۔',
    editDetails: 'تفصیلات ترمیم کرو', availableLabel: 'دستیاب', standbyLabel: 'اسٹینڈ بائی',
    signInReq: 'خون دی درخواست لئی سائن اِن کرو۔', signInReqDesc: 'تہاڈی درخواست تے عطیہ دین والے دی چیٹ اک محفوظ اکاؤنٹ نال جڑی ہونی چاہیدی اے۔',
    donorsPageDesc: 'بلڈ گروپ تے شہر دے حساب نال موافق عطیہ دین والے کارڈ ویکھو۔ رابطے دی نجی تفصیلات میچ قبول ہون تک محفوظ رہندیاں ہن۔',
    liveDirectory: 'لائیو ڈائریکٹری', deviceCache: 'ڈیوائس کیش',
    cancelBtn: 'منسوخ', messageToLabel: 'پیغام بھیجو', subjectLabel: 'موضوع', messageLabel: 'پیغام', sendingBtn: 'بھیجیا جا رہا اے…', sendMessageBtn: 'پیغام بھیجو',
    requestsPageDesc: 'فعال درخواستاں ہسپتال تے فوریت دے تناظر نال دکھائی دیندیاں ہن۔ سائن اِن توں بعد درخواست بناؤ تاکہ میچنگ محفوظ رہے۔',
    tryAgain: 'دوبارہ کوشش کرو',
    requestsEyebrow: 'LifeLink / فوری لوڑ', noRequestsDesc: 'جدوں کوئی خاندان درخواست دیوے گا تاں فوری درخواستاں ایتھے دکھائی دیسن۔',
    unitSingle: 'یونٹ لوڑیدا', unitPlural: 'یونٹ لوڑیدے', requiredByPrefix: 'لوڑیدا', openBtn: 'کھولو',
    donorDetailsLabel: 'عطیہ دین والے دی تفصیل',
    saveChanges: 'تبدیلیاں محفوظ کرو',
    prNeedBlood: 'خون چاہیدا اے؟', prRequestBlood: 'خون دی درخواست', prRequestBloodDesc: 'ہسپتال تے فوریت شیئر کرو — موافق عطیہ دین والیاں نوں اطلاع ملے گی۔',
    prInboxLabel: 'رسپانس انباکس', prAlertsMessages: 'الرٹس تے سندیساں', prAlertsDesc: 'عطیہ کنندہ دیاں درخواستاں، میچز، تے نجی چیٹس۔',
    prFindDonor: 'عطیہ دین والا لبھو', prBrowseDesc: 'نیڑے دے تصدیق شدہ خون دے عطیہ دین والیاں نوں گروپ تے مقام نال لبھو۔',
    prNoProfile: 'ہنے کوئی عطیہ کنندہ پروفائل نئیں', prNoProfileDesc: 'ہنگامی تلاش وچ ظاہر ہون تے جانیں بچاون لئی عطیہ دین والے وجوں رجسٹر کرو۔',
    prRegisterDonor: 'عطیہ دین والے وجوں رجسٹر کرو', prSignInH1: 'اپنا پروفائل ویکھن لئی سائن اِن کرو۔', prSignInDesc: 'تہاڈی عطیہ دین والے دی تفصیلات، الرٹس، تے نجی چیٹس سائن اِن توں بعد ایتھے دکھائی دیسن۔',
    donorsEyebrow: 'LifeLink / دریافت', yearsLabel: 'سال', msgBtn: 'سندیسہ',
    composerToLabel: 'سندیسہ بھیجو', composerSubjectPlaceholder: 'خون کوآرڈینیشن بینتی…',
    composerMsgPlaceholder: 'اپنا تعارف کراؤ تے دسو تہانوں کیہ لوڑ اے۔ عطیہ دین والے نوں ای میل اطلاع ملے گی۔',
    liveDataUnavailable: 'لائیو ڈونر ڈیٹا دستیاب نئیں۔', staleNotice: 'نیٹ ورک غیر دستیاب ہون دوران تہاڈے حالیہ کیش عطیہ دین والے دکھائے جا رہے نیں۔',
    noMatchingDonors: 'ہنے کوئی موافق عطیہ دین والا درج نئیں۔', tryAnotherCity: 'کوئی ہور شہر آزماؤ یا جدوں نیٹ ورک تازہ ہووے تاں دوبارہ ویکھو۔',
    savingLabel: 'محفوظ ہو رہا اے…', listeningLabel: 'سن رہا اے', readyLabel: 'تیار', confirmTitle: 'براہ کرم تصدیق کرو', confirmSosBtn: 'SOS دی تصدیق کرو',
    familySendSos: 'خاندانی SOS بھیجو', familySignInSosMsg: 'خاندانی SOS استعمال کرن توں پہلاں سائن اِن کرو۔', familySignInSendSos: 'خاندانی SOS بھیجن توں پہلاں سائن اِن کرو۔',
    familySosSent: 'SOS تہاڈے خاندانی حلقے نوں بھیج دتا گیا۔', familySosError: 'SOS بھیجیا نئیں جا سکیا۔ جے خطرہ فوری اے تاں مقامی ایمرجنسی سروسز نوں کال کرو۔', inboxSignInBtn: 'سائن اِن',
    msgEyebrow: 'LifeLink / سندیساں', msgConversationsTitle: 'گفتگو۔', msgConversationsDesc: 'خون دے عطیہ دین والیاں نال تہاڈے ٹکٹ اُتے مبنی سندیساں۔ ہر گفتگو نجی تے ٹریک شدہ اے۔',
    msgEmptyTitle: 'ہنے کوئی گفتگو نئیں۔', msgEmptyDesc: 'دستیاب عطیہ دین والیاں تے جاؤ تے کسے وی کارڈ اُتے سندیسہ دباؤ۔', msgWithPrefix: 'نال',
    msgLoadError: 'گفتگو لوڈ نئیں ہو سکی۔', msgBackToMessages: '← سندیساں', msgThreadEmpty: 'ہنے کوئی سندیسہ نئیں۔ ہیٹھاں گفتگو شروع کرو۔',
    msgReplyPlaceholder: 'اپنا جواب لکھو… عطیہ دین والے نوں ای میل اطلاع ملے گی۔', msgSending: 'بھیجیا جا رہا اے…', msgSendReply: 'جواب بھیجو', msgReplyError: 'جواب بھیجیا نئیں جا سکیا۔',
    aiNewChat: 'نویں چیٹ', aiConversationsLabel: 'گفتگوواں', aiNoConversations: 'ہنے کوئی گفتگو نئیں', aiDeleteTitle: 'مٹاؤ',
    aiEmergencyTitle: '🚨 ایمرجنسی؟', aiEmergencyBody: 'ساہ لین وچ دقت، سینے وچ درد، شدید خون وگنا — 1122 تے کال کرو یا نیڑے دے ہسپتال جاؤ۔',
    aiPrivacyNote: '🔒 ایس چیٹ وچ ناں، شناختی کارڈ، فون یا پتہ شیئر نہ کرو۔', aiMenuAria: 'مینو',
    aiTopbarName: 'LifeLink صحت معاون', aiTopbarSub: 'صرف عام رہنمائی · تشخیص نئیں',
    aiWelcomeBody: 'اپنی علامت دسو — پنجابی، انگریزی، یا کسے وی زبان وچ۔\nمیں محفوظ عام رہنمائی دیاں گا۔ ایہہ تشخیص نئیں اے۔',
    aiChip1: '🌡️ بخار تے سر درد', aiChip2: '💪 بازو وچ درد', aiChip3: '🩸 خون دا عطیہ', aiChip4: '❤️ سینے وچ درد', aiChip5: '👶 بچے نوں بخار', aiChip6: '💉 شوگر کنٹرول',
    aiChip1Prompt: 'میں‌نوں بخار اے تے سر درد ہو رہیا اے، کی کراں؟', aiChip2Prompt: 'کھبے بازو وچ درد ہو رہیا اے، کی ایہ سنگین اے؟', aiChip3Prompt: 'خون دا عطیہ کرن لئی کی تقاضے نیں؟', aiChip4Prompt: 'سینے وچ درد ہو رہیا اے، کی کراں؟', aiChip5Prompt: 'بچے نوں بخار اے، گھر تے کی کراں؟', aiChip6Prompt: 'شوگر (ذیابیطس) کنٹرول کرن لئی تجاویز دسو',
    aiInputPlaceholder: 'علامت یا صحت دا سوال لکھو… (پنجابی / انگریزی)', aiSendTitle: 'بھیجو (Enter)',
    aiDisclaimer: 'LifeLink صحت AI · صرف عام معلومات · ہمیشہ مستند ڈاکٹر نال صلاح کرو · ایمرجنسی: 1122',
    aiErrorMessage: 'معاون ہنے دستیاب نئیں۔ جے علامات شدید ہن تاں فوراً ڈاکٹر یا ایمرجنسی کیئر نال رابطہ کرو۔',
    hospEyebrow: 'LifeLink / نگہداشت ڈائریکٹری', hospH1: 'ہسپتال، بغیر اندازے دے۔', hospLead: 'سفر توں پہلاں ایمرجنسی ڈیسک، بلڈ بینک دی صلاحیت، تے آخری اپ ڈیٹ ویکھو۔',
    hospLiveNote: 'تازگی لائیو چیک کیتی گئی', hospCacheNote: 'صرف پڑھن جوگ کیش', hospSearchLabel: 'ہسپتال لبھو', hospSearchPlaceholder: 'ناں، شہر، یا علاقہ', hospRefreshBtn: 'ڈائریکٹری تازہ کرو',
    hospLoadError: 'ہسپتال ڈائریکٹری لوڈ نئیں ہو سکی۔', hospEmptyTitle: 'ایس تلاش نال کوئی سہولت نئیں لبھی۔', hospEmptyDesc: 'کوئی شہر آزماؤ یا مکمل ڈائریکٹری استعمال کرو۔',
    hospLastReported: 'آخری رپورٹ', hospEmergencyDesk: 'ایمرجنسی ڈیسک', hospContactFacility: 'سہولت نال رابطہ کرو', hospBedCapacity: 'بیڈ دی گنجائش', hospNotReported: 'رپورٹ نئیں ہویا',
    hospAvailableSuffix: 'دستیاب', hospOxygen: 'آکسیجن', hospCheckBeforeTravel: 'سفر توں پہلاں چیک کرو',
    hospCapacityNotReported: 'گنجائش رپورٹ نئیں ہوئی', hospCapacityAvailable: 'گنجائش دستیاب', hospCapacityLimited: 'گنجائش محدود',
    hospGetDirections: 'راستہ ویکھو', hospCallDesk: 'ڈیسک نوں کال کرو', hospMarkUnavailable: 'غیر دستیاب نشان کرو', hospMarkAvailable: 'دستیاب نشان کرو', hospSignInUpdate: 'اپ ڈیٹ لئی سائن اِن کرو',
    hospDefaultName: 'ہسپتال', hospDefaultAddress: 'پتہ فراہم نئیں کیتا گیا', hospUpdateError: 'دستیابی اپ ڈیٹ نئیں ہو سکی۔ دوبارہ کوشش کرو۔', hospDefaultCity: 'پاکستان',
    elderEyebrow: 'LifeLink / بزرگ دیکھ بھال', elderH1: 'دوا دا اک نرم معمول۔', elderLead: 'دوا لین والے شخص تے خیال رکھن والے خاندانی فرد لئی وڈے، صاف مرحلے۔',
    elderToday: 'اج', elderOfWord: 'وچوں', elderDosesMarked: 'خوراکاں لئیاں گئیاں نشان زد', elderSignInNotice: 'اپنا نجی دوا شیڈول لوڈ کرن تے پیش رفت محفوظ کرن لئی سائن اِن کرو۔',
    elderLoadError: 'تہاڈا دوا شیڈول لوڈ نئیں ہو سکیا۔', elderOfflineNotice: 'تسی آف لائن او۔ ایہہ ایس ڈیوائس دا کیش شدہ شیڈول اے؛ لئی گئی خوراک دی اپ ڈیٹ لئی کنکشن چاہیدا ہووے گا۔',
    elderEmptyTitle: 'ہنے کوئی دوا یادہانی نئیں۔', elderEmptyDesc: 'ہیٹھاں اگلی دوا شامل کرو تاکہ پورا حلقہ منصوبہ جان سکے۔', elderSetTime: 'وقت مقرر کرو',
    elderTakenLabel: 'لئی گئی', elderMarkTaken: 'لئی گئی نشان کرو', elderMarkTakenDose: 'خوراک لئی گئی نشان کرو', elderDosesTodayLabel: 'اج خوراکاں', elderRemoveBtn: 'ہٹاؤ', elderRemoveConfirmTitle: 'یادہانی ہٹاؤ؟', elderRemoveConfirmBody: 'ایہ دوا یادہانی تے ایہدی تاریخ ہمیشہ لئی مٹ جائے گی۔', elderRemoveConfirmBtn: 'ہاں، ہٹاؤ', elderVoiceSafety: 'آواز نال تیار حفاظت', elderNeedHelp: 'ہنے مدد چاہیدی اے؟',
    elderMedNote: 'دوا دا ویلا یاد رکھو', elderFamilyNotifyNote: 'مدد لئی خاندان نوں اطلاع دیو', elderTakenSmall: 'لے لئی', elderPendingSmall: 'باقی',
    elderSosDesc: '"SOS" کہو یا بٹن استعمال کرو۔ LifeLink تہاڈے خاندانی حلقے نوں الرٹ بھیجن توں پہلاں تصدیق منگے گا۔',
    elderListeningSos: 'SOS سن رہا اے…', elderActivateSos: 'آواز SOS فعال کرو', elderBuildPlan: 'منصوبہ بناؤ', elderAddReminder: 'یادہانی شامل کرو',
    elderAddReminderDesc: 'نسخے تے لکھیا ناں تے سادہ وقت استعمال کرو۔', elderSignInHint: 'یادہانیاں محفوظ کرن تے خوراکاں ٹریک کرن لئی سائن اِن کرو۔',
    elderMedName: 'دوا دا ناں', elderDosage: 'خوراک', elderDosagePlaceholder: '1 گولی', elderFrequency: 'تکرار',
    elderFreqDaily: 'روزانہ', elderFreqTwice: 'دن وچ دو واری', elderFreqWeekly: 'ہفتہ وار', elderFreqAsNeeded: 'لوڑ موجب', elderTime: 'وقت',
    elderAdding: 'شامل ہو رہا اے…', elderAddReminderBtn: 'یادہانی شامل کرو', elderSosConfirmTitle: 'خاندانی SOS بھیجو؟',
    elderSosConfirmBody: 'ایہہ تہاڈے LifeLink خاندانی حلقے نوں مطلع کرے گا۔ جے خطرہ یا شدید علامت ہووے تاں فوراً ایمرجنسی سروسز استعمال کرو۔',
    elderValidationMsg: 'ناں، خوراک، تے وقت شامل کرو۔', elderSignInSaveMsg: 'دوا شیڈول محفوظ کرن لئی سائن اِن کرو۔', elderSaveError: 'یادہانی محفوظ نئیں ہو سکی۔ دوبارہ کوشش کرو۔',
    elderSignInTakenMsg: 'لئی گئی خوراک ریکارڈ کرن لئی سائن اِن کرو۔', elderTakenError: 'ایہہ خوراک ریکارڈ نئیں ہو سکی۔ دوبارہ کوشش کرو۔',
    elderNoSosPhrase: 'کوئی SOS جملہ نئیں سنیا گیا۔ دوبارہ کوشش کرو یا تصدیقی بٹن استعمال کرو۔',
    familyEyebrow: 'LifeLink / خاندانی حلقہ', familyH1: 'اوہ لوک جیہڑے جواب دیندے ہن۔', familyLead: 'چُنو کہ کون الرٹ لوے، تسی کی شیئر کردے او، تے کدوں گروپ کال سنبھالے۔',
    familyCircleMembers: 'حلقے دے فرد', familyLoadError: 'تہاڈا خاندانی حلقہ لوڈ نئیں ہو سکیا۔', familySignInNotice: 'اپنا نجی خاندانی حلقہ لوڈ کرن تے الرٹ بھیجن لئی سائن اِن کرو۔',
    familyDefaultMemberName: 'خاندان دا فرد', familyDefaultRelation: 'قابل اعتماد رشتہ',
    familyYourCircle: 'تہاڈا حلقہ', familyPrivateDefault: 'بطور ڈیفالٹ نجی', familyStartTrusted: 'اک قابل اعتماد شخص نال شروع کرو',
    familyEmptyTitle: 'ہنے کوئی خاندانی فرد نئیں۔', familyEmptyDesc: 'حفاظتی الرٹ لین لئی کسے قابل اعتماد شخص نوں سدو۔', familyReadyAlerts: 'الرٹ لین لئی تیار',
    familyHandoffBtn: 'کال منتقل کرو', familyHandingOff: 'منتقل ہو رہی اے…', familyAllowLocation: 'مقام دی اجازت دیو',
    familyLocationControls: 'مقام دے کنٹرول', familyShareNeeded: 'صرف اوہو شیئر کرو جیہڑا ضروری اے۔',
    familyLocationDesc: 'تہاڈی لائیو لوکیشن اوس ویلے تک بند اے جدوں تک تسی شیئر کرن دا انتخاب نہ کرو۔ ایہہ سیٹنگ نویں SOS الرٹس تے لاگو ہوندی اے۔',
    familyLocationOn: 'لوکیشن شیئرنگ آن اے', familyLocationOff: 'لوکیشن شیئرنگ آف اے',
    familyLocationOnDesc: 'تہاڈا حلقہ الرٹ دوران تہانوں لبھ سکے گا۔', familyLocationOffDesc: 'SOS وچ تہاڈی لائیو لوکیشن شامل نئیں ہووے گی۔',
    familyRecentAlerts: 'حالیہ الرٹس', familyNoAlerts: 'ایس حلقے وچ ہنے کوئی الرٹ نئیں۔', familyAlertFallback: 'خاندانی الرٹ', familyRecently: 'حال ای وچ',
    familyGrowCircle: 'حلقہ ودھاؤ', familyInviteTitle: 'کسے قابل اعتماد رشتہ دار نوں سدو۔', familyInviteDesc: 'جدوں وی تسی خاندانی SOS بھیجو گے اوہناں نوں ایمرجنسی الرٹ ای میل ملے گی۔',
    familySignInActions: 'سدن، کال کرن، یا خاندانی الرٹ بھیجن لئی سائن اِن کرو۔', familyNameLabel: 'ناں', familyRelation: 'رشتہ',
    familyRelParent: 'والدین', familyRelSibling: 'بہن بھرا', familyRelSpouse: 'شریک حیات', familyRelFriend: 'دوست', familyRelCaregiver: 'دیکھ بھال کرن والا',
    familyEmailLabel: 'ای میل', familyEmailPlaceholder: 'name@example.com', familySendingInvite: 'بھیجیا جا رہا اے…', familySendInviteBtn: 'سدا بھیجو',
    familySosConfirmTitle: 'اپنے حلقے نوں الرٹ بھیجو؟', familySosWithLocation: 'تہاڈے SOS وچ تہاڈی لائیو لوکیشن شامل ہووے گی۔',
    familySosWithoutLocation: 'تہاڈے SOS وچ تہاڈی لائیو لوکیشن شامل نئیں ہووے گی۔', familyRespondNote: 'تہاڈا خاندان LifeLink دے ذریعے جواب دے سکدا اے۔',
    familySignInInvite: 'خاندانی فرد نوں سدن لئی سائن اِن کرو۔', familyInviteSent: 'سدا ای میل بھیج دتی گئی۔', familyInviteError: 'سدا بھیجیا نئیں جا سکیا۔ دوبارہ کوشش کرو۔',
    familySignInLocation: 'لوکیشن دیاں اجازتاں اپ ڈیٹ کرن لئی سائن اِن کرو۔', familyLocationError: 'لوکیشن دی اجازت اپ ڈیٹ نئیں ہو سکی۔',
    familySignInHandoff: 'گروپ کال منتقل کرن توں پہلاں سائن اِن کرو۔', familyHandoffSentPrefix: 'گروپ کال منتقل بھیج دتی گئی', familyHandoffError: 'گروپ کال منتقل نئیں کیتی جا سکی۔',
    familyLocationDenied: 'مقام تک رسائی مسترد کر دتی گئی، ایس لئی SOS مقام دے بغیر بھیجیا گیا۔',
    offEyebrow: 'LifeLink / ڈیوائس تیاری', offH1: 'جدوں سگنل خاموش ہو جاوے۔', offLead: 'ضروری چیزاں نظر وچ رکھو، جانو کی کیش ہویا اے، تے حساس تبدیلی توں پہلاں دوبارہ رابطہ کرو۔',
    offOnline: 'تسی آن لائن او', offOffline: 'تسی آف لائن او', offOnlineDesc: 'لائیو اقدامات دستیاب ہن۔', offOfflineDesc: 'صرف پڑھن جوگ کیش شدہ نگہداشت دستیاب اے۔',
    offDonorCache: 'عطیہ دین والے دا کیش', offDonorSingular: 'عطیہ دین والا', offDonorPlural: 'عطیہ دین والے', offDonorCacheDesc: 'ایس ڈیوائس تے محفوظ حالیہ عطیہ دین والے کارڈ۔', offViewDonors: 'عطیہ دین والے ویکھو',
    offMedicineCache: 'دوا کیش', offReminderSingular: 'یادہانی', offReminderPlural: 'یادہانیاں', offMedicineCacheDesc: 'کیش شدہ دوا شیڈول، لئی گئی حالت سمیت۔', offOpenSchedule: 'شیڈول کھولو',
    offBeforeTravel: 'سفر توں پہلاں', offPlanH2: 'اک نکی جیہی منصوبہ بندی اک اوکھا پل روک دیندی اے۔',
    offStep1Title: 'تازہ ترین شیڈول کھولو', offStep1Desc: 'دوا کیش توں خوراک دے اوقات دی تصدیق کرو۔',
    offStep2Title: 'ہسپتال دا راستہ محفوظ کرو', offStep2Desc: 'راستیاں لئی کنکشن چاہیدا اے، ایس لئی نکلن توں پہلاں کھولو۔',
    offStep3Title: 'حساس اقدامات لئی دوبارہ رابطہ کرو', offStep3Desc: 'SOS، سدے، دستیابی، تے لئی گئی خوراک دیاں اپ ڈیٹس صرف محفوظ سرور دے ذریعے بھیجیاں جاندیاں ہن۔',
    offPrivacyTitle: 'ایس ڈیوائس تے رازداری', offPrivacyH2: 'کیش شدہ ڈیٹا مقامی رہندا اے۔',
    offPrivacyDesc: 'LifeLink عطیہ دین والے کارڈ تے دوا یادہانیاں ایس براؤزر وچ محفوظ کردا اے تاکہ سگنل توں بغیر وی نگہداشت منصوبہ لابھدائک رہے۔ کیش ہٹاون لئی ایہہ براؤزر صاف کرو۔',
    offClearCache: 'مقامی کیش صاف کرو', offClearedMsg: 'مقامی عطیہ دین والے تے دوا کیش صاف کر دتے گئے۔',
    inboxEyebrow: 'LifeLink / رسپانس انباکس', inboxH1: 'الرٹس، میچز، تے سندیساں۔',
    inboxLead: 'عطیہ دین والے ایتھے درخواستاں ویکھدے ہن۔ درخواست دین والے ایتھے قبول شدہ میچز تے نویں نجی چیٹ سندیساں ویکھدے ہن۔',
    inboxOpenChats: 'نجی چیٹس کھولو', inboxDonorAlerts: 'عطیہ دین والے دے الرٹس', inboxRequestsMatch: 'درخواستاں جیہڑیاں تہاڈے نال میل کھاندیاں ہن', inboxUnitsSuffix: 'یونٹ',
    inboxAccept: 'قبول کرو تے چیٹ کرو', inboxDecline: 'دستیاب نئیں', inboxNoAlerts: 'ہنے کوئی عطیہ دین والا الرٹ نئیں۔ موافق درخواست آون تے LifeLink تہانوں مطلع کرے گا۔',
    inboxAppNotifs: 'ایپ دے اندر اطلاعاں', inboxKeepClose: 'اہم پل قریب رکھو۔', inboxMarkRead: 'پڑھیا ہویا نشان کرو', inboxNoNotifs: 'ہنے کوئی اطلاع نئیں۔',
    inboxSignInH1: 'الرٹس ویکھن لئی سائن اِن کرو۔', inboxSignInDesc: 'قبول شدہ میچز، عطیہ دین والے دیاں درخواستاں، تے نویں چیٹ سندیساں ایتھے دکھائی دیسن۔',
    inboxLoadError: 'اطلاعاں ہنے دستیاب نئیں۔', inboxRespondError: 'ایہہ جواب محفوظ نئیں ہو سکیا۔',
    roomsEyebrow: 'LifeLink / نجی نگہداشت کمرے', roomsH1: 'اطمینان نال ہم آہنگی کرو۔', roomsLead: 'صرف قبول شدہ عطیہ دین والے-درخواست دین والے میچز نجی چیٹ روم وچ داخل ہو سکدے ہن۔',
    roomsBackAlerts: 'الرٹس تے واپس', roomsPrivateMatch: 'نجی میچ', roomsOpenChat: 'چیٹ کھولو',
    roomsEmpty: 'ہنے کوئی نجی میچ روم نئیں۔ عطیہ دین والا الرٹ قبول کرو یا درخواست دین والے دے تہاڈا جواب قبول کرن دا انتظار کرو۔',
    roomsAccessEyebrow: 'LifeLink / نجی چیٹ', roomsSignInH1: 'چیٹس کھولن لئی سائن اِن کرو۔',
    roomChatBackLink: 'نجی نگہداشت کمرے', roomChatDefaultTitle: 'نجی میچ چیٹ', roomChatAlertsBtn: 'الرٹس', roomChatYou: 'تسیں',
    roomChatEmpty: 'ہجے تیک کوئی پیغام نئیں۔ ہسپتال دیاں تفصیلاں دی تصدیق کرو تے محفوظ طریقے نال ہم آہنگی کرو۔', roomChatPlaceholder: 'واضح، باادب پیغام لکھو…',
    roomChatSend: 'بھیجو', roomChatSignInH1: 'ایس روم نوں کھولن لئی سائن اِن کرو۔', roomChatSendError: 'پیغام نئیں بھیجیا جا سکیا۔',
  },
  ps: {
    find: 'وینه وینه', request: 'د وینې غوښتنه', assistant: 'روغتیا AI', signIn: 'ننوتل / لاګ اِن',
    eyebrow: 'پاکستان / د مرستې شبکه', hero: 'ښه خلک، په سم وخت کې.', description: 'LifeLink له کورنیو سره د بیړني حالت پر مهال مناسب وینه ورکوونکي پیدا کوي.',
    browse: 'شته وینه ورکوونکي', start: 'غوښتنه پیل کړئ', donors: 'شته وینه ورکوونکي', requests: 'فعالې غوښتنې',
    viewAll: 'ټول وګورئ', privacy: 'د اړیکې عام معلومات تر خوندي میچ پورې پټ وي.',
    askTitle: 'په احتیاط پوښتنه وکړئ، روښانه پوه شئ.', askDescription: 'خپله روغتیايي ستونزه په خپله ژبه ولیکئ. مرستیال یوازې عمومي معلومات ورکوي.',
    send: 'له مرستیال وپوښتئ', placeholder: 'بېلګه: د کیلې له خوړلو وروسته مې معده درد کوي…', doctor: 'تل له مسلکي ډاکټر سره مشوره وکړئ.',
    loading: 'ژوندی معلومات لوډ کېږي…', unavailable: 'ژوندی معلومات اوس نشته.', noDonors: 'اوس مناسب وینه ورکوونکی نشته.', noRequests: 'اوس فعاله غوښتنه نشته.',
    navDonors: 'وینه ورکوونکي', navHospitals: 'روغتیاتونه', navElderCare: 'د ډیر عمر پالنه', navFamily: 'کورنۍ', navMessages: 'پیغامونه', navAdmin: 'مدیریت',
    onlineStatus: 'آنلاین', offlineStatus: 'آفلاین',
    notifications: 'خبرتیاوې', markAllRead: 'ټول لوستل شوي نښه کړئ', allCaughtUp: 'ټول مو ولوستل ✓', viewAllAlerts: 'ټولې خبرتیاوې وګورئ →',
    footerBrand: 'LifeLink د وینې بیړي', footerTag: 'د پاکستان لپاره د خصوصیت لومړیتوب هماهنګي', offlinePlan: 'آفلاین د پالنې پلان',
    heroPill: 'د پاکستان د غبرګون شبکه — ژوندۍ', heroH1a: 'یوه ژوند وژغورئ.', heroH1b: 'اوس.',
    heroLead: 'LifeLink د کورنیو سره د مناسب وینه ورکوونکو اتصال کوي — د هر ګام پر مهال د خصوصیت او درناوي سره.',
    browseDonors: 'وینه ورکوونکي وګورئ', trustedBy: 'باور لري', donorsCount: 'وینه ورکوونکي', citiesCount: 'ښارونه', responseCount: 'غبرګون', privateCount: 'خصوصي',
    networkLive: 'ژوندۍ — پاکستان', networkUptime: 'شبکه 24/7 آنلاین',
    f1Title: 'راتلونکی خوندي ګام ومومئ', f1Body: 'د وینې ډله، شتون، وړتیا، او ځای یوه ځای کې روښانه وي.',
    f2Title: 'د ټول حلقې پالنه', f2Body: 'کله چې فشار لوړ وي دوا، د کورنۍ خبرتیاوې، روغتیاتونه، او ترلاسه کول نږدې وساتئ.',
    f3Title: 'د ډیزاین له مخې خصوصیت',
    card1Label: '01 / روغتیاتونه', card1Title: 'پوه شئ چرته پالنه چمتو ده.', card1Body: 'د بیړني ظرفیت پرتله کړئ، سم میز ته زنګ ووهئ، او لارښوونه پرانیزئ.', card1Link: 'لیست پرانیزئ →',
    card2Label: '02 / د ډیر عمر پالنه', card2Title: 'هره دوز اسانه کړئ.', card2Body: 'ساده یادونه، د دوز تعقیب، او د غږ مرسته SOS.', card2Link: 'د دوا پلان پرانیزئ →',
    card3Label: '03 / د کورنۍ حلقه', card3Title: 'خپل خلک نږدې وساتئ.', card3Body: 'سم ځای اشاره واستوئ، خبرتیا واستوئ، ډله ایزه زنګ لیږدئ.', card3Link: 'د کورنۍ حلقه پرانیزئ →',
    offlineReady: 'آفلاین چمتو', offlineTitle: 'پالنه د کمزوري سیګنال پر مهال نه ودرېږي.', offlineBody: 'د وینه ورکوونکو او دوا ډیټا پدې وسیله کې شتون لري.', viewOffline: 'آفلاین پینل وګورئ',
    careNetwork: 'د پالنې شبکه', siShowEyebrow: 'پاکستان / د پالنې شبکه', siShowH1: 'ښه پالنه د سم اتصال سره پیل کېږي.',
    siShowP: 'د وینې د موندلو، د کورنۍ مرستې، او د هر مهم شیبې د بل خوندي ګام اخیستلو پرسکونه لار.',
    siFeat1Title: 'وینه ورکوونکی ومومئ', siFeat1Sub: 'تصدیق شوی، مناسب میچ', siFeat2Title: 'سره یوځای پالنه', siFeat2Sub: 'دوا، روغتیاتونه، کورنۍ',
    siPrivate: 'د ډیزاین له مخې خصوصي', siAvailable: 'چې اړتیا وي شتون لري',
    siPanelEyebrow: 'ښه راغلاست', siBack: 'کور ته ستنیږئ', siH2: 'LifeLink کې ننوځئ.', siP: 'خپل د وینې او پالنې ډشبورډ ته لاړ شئ.',
    siTrust: 'ستاسو حساب ستاسو د پالنې حلقه یوه خوندي ځای کې ساتي.',
    suShowEyebrow: 'د غبرګون شبکې سره یوځای شئ', suShowH1: 'ستاسو د وجې کوم سړی به وخت سره مرسته وموندي.',
    suShowP: 'د وینې ورکولو، مرستې غوښتلو، او خپلو خلکو سره نږدې ساتلو لپاره یو خوندي پروفایل جوړ کړئ.',
    suFeat1Title: 'د اطمینان سره وینه ورکړئ', suFeat1Sub: 'وړتیا روښانه پاتې کېږي', suFeat2Title: 'پالنه نږدې وساتئ', suFeat2Sub: 'د کورنۍ او دوا مرسته',
    suPrivate: 'د ډیزاین له مخې خصوصي', suFor: 'د پاکستان لپاره جوړ شوی',
    suPanelEyebrow: 'نوی یاست؟', suBack: 'کور ته ستنیږئ', suH2: 'خپل LifeLink حساب جوړ کړئ.', suP: 'د خپل حلقې لپاره یو خوندي، پرسکونه د پالنې شبکې سره یوځای شئ.',
    suTrust: 'ستاسو پروفایل خوندي او ستاسو کنترول کې پاتې کېږي.',
    dbEyebrow: 'LifeLink / ډشبورډ', welcomeBack: 'ښه راغلاست،', dbSub: 'ستاسو د وینې ورکوونکو شبکه — ژوندۍ د پاکستان پر اوږدو.',
    reqBloodBtn: 'د وینې غوښتنه', browseDonorsBtn: 'وینه ورکوونکي وګورئ', messagesBtn: 'پیغامونه',
    bloodGroupLabel: 'د وینې ډله', requestsRespondedLabel: 'ځوابولې غوښتنې', livesImpactedLabel: 'اغیزمن ژوندونه', cityLabel: 'ښار',
    donorStatusTitle: 'د وینه ورکوونکي حالت', notRegistered: 'لا د وینه ورکوونکي په توګه نه یاست راجستر شوی.', registerNow: 'اوس راجستر شئ',
    availableEmergency: 'د بیړني لپاره شته', onStandby: 'اماده', manageProfile: 'پروفایل اداره کړئ →',
    activeMatchesTitle: 'فعال میچونه', noActiveMatches: 'اوس فعال میچ خونه نشته.', createRequest: 'غوښتنه جوړه کړئ', matchRoomLabel: 'میچ خونه',
    recentAlertsTitle: 'وروستۍ خبرتیاوې', seeAll: 'ټول وګورئ →', allCaughtUpAlerts: 'ستاسو ټولې خبرتیاوې لوستل شوې دي.',
    hospitalsLabel: 'روغتیاتونه', hospitalsDesc: 'خپل سره بیړني پالنه ومومئ',
    elderCareLabel: 'د ډیر عمر پالنه', elderCareDesc: 'د دوا یادونه او SOS',
    familyCircleLabel: 'د کورنۍ حلقه', familyCircleDesc: 'خپل خلک نږدې وساتئ',
    healthAILabel: 'روغتیا AI', healthAIDesc: 'د وړتیا او نښو پوښتنه وکړئ',
    signInDash: 'ډشبورډ لیدلو لپاره ننوځئ.', signInDashBody: 'ستاسو د وینه ورکوونکي حالت، میچونه، او خبرتیاوې دلته ښودل کېږي.',
    donateTitle: 'د اطمینان سره وینه ورکړئ.', donateSubtitle: 'ځان سکرین کړئ، خپل د وینه ورکوونکي تفصیلات شریک کړئ، او انتخاب وکړئ کله ځوابولی شئ.',
    stepScreen: 'سکرین', stepProfile: 'پروفایل', stepReady: 'چمتو',
    step1Title: 'ګام ۱ / ژوندی د وړتیا چک', step1Desc: 'دا یوازې لارښوونه ده؛ د وینې د بانک روزل شوی کارمندان به وروستی پریکړه وکړي.',
    ageLabel: 'عمر', lastDonationLabel: 'د وروستي وینه ورکولو نیټه', healthyCheck: 'نن ما ته ښه احساس کېږي او هیڅ فعاله ناروغي نلرم',
    checkingElig: 'وړتیا چک کېږي…', continueSafely: 'خوندي ادامه ورکړئ',
    step2Title: 'ګام ۲ / د وینه ورکوونکي پروفایل', step2Desc: 'د اړیکې تفصیلات تر قبول شوي میچ خونه پورې خوندي پاتې کېږي.',
    fullNameLabel: 'بشپړ نوم', provinceLabel: 'ولایت', areaLabel: 'سیمه', phoneLabel: 'تلیفون', prefContactLabel: 'خوښه اړیکه',
    availCheck: 'زه کولی شم د بیړني غوښتنو ځواب ورکړم',
    creatingProfile: 'پروفایل جوړیږي…', createDonorProfile: 'د وینه ورکوونکي پروفایل جوړ کړئ',
    readyToHelp: 'تاسو مرستې لپاره چمتو یاست.', openMyProfile: 'زما پروفایل پرانیزئ', viewAlertsBtn: 'خبرتیاوې وګورئ',
    beforeDonate: 'له وینه ورکولو مخکې', donateTip1: 'اوبه وڅکئ او استراحت وکړئ.', donateTip2: 'پیژندنه راوړئ.',
    donateTip3: 'د روزل شوي کارمندانو اجازه ورکول به وړتیا تایید کړي.', donateTip4: 'حساس تفصیلات عامه چیټ کې مه ورکوئ.',
    signInToRegister: 'له راجسترولو مخکې ننوځئ.', signInToRegisterDesc: 'هر د وینه ورکوونکي پروفایل له خوندي حساب سره تړل شوی دی.',
    requestTitle: 'سمه مرسته وغواړئ.', requestDesc: 'تفصیلات شریک کړئ — موږ به ستاسو ښار کې مناسب، شته وینه ورکوونکي ژر ومومو.',
    privateMatching: 'خصوصي میچینګ', stepDetails: 'تفصیلات', stepMatch: 'میچ', stepChat: 'چیټ',
    patientDetails: 'د ناروغ تفصیلات', patientDetailsDesc: 'یوازې هغه معلومات شریک کړئ چې وینه ورکوونکي ته د عمل لپاره اړین وي.',
    patientNameLabel: 'د ناروغ نوم', unitsNeeded: 'اړتیا وحدتونه', emergencyLevelLabel: 'د بیړني کچه',
    hospitalNameLabel: 'د روغتیایي نوم', areaOrSector: 'سیمه / سیکټر', requiredByLabel: 'تر کله درکار دی', dateTimeHint: 'راتلونکی نیټه او وخت انتخاب کړئ.',
    attendantName: 'د حاضر کس نوم', attendantPhone: 'د حاضر کس تلیفون', additionalNotes: 'اضافي یادداشتونه', optionalLabel: '(اختیاري)',
    findDonors: 'مناسب وینه ورکوونکي ومومئ →', searchingDonors: 'مناسب وینه ورکوونکي لټول کېږي…',
    whatHappensNext: 'بیا به څه وشي؟', nextStep1: 'LifeLink ستاسو ښار کې مناسب، شته وینه ورکوونکي موندي.', nextStep2: 'تاسو یو وینه ورکوونکی انتخاب کړئ او یو خصوصي پیغام پرانیزئ.', nextStep3: 'وینه ورکوونکي ته سمدلاسه د بریښنالیک خبرتیا رسي.', nextStep4: 'خوندي هماهنګي وکړئ — له وینه ورکولو مخکې د روغتیایي وینې بانک کې تایید وکړئ.',
    criticalRequest: '⚠ بحراني غوښتنه', criticalDesc: 'د ژوند ګواښونکو بیړني حالاتو کې د خپل ښار د وینې بانک او د روغتیایي بیړني میز ته مستقیماً هم زنګ ووهئ.',
    editDetails: 'تفصیلات سمول', availableLabel: 'شته', standbyLabel: 'اماده',
    signInReq: 'د وینې غوښتنې لپاره ننوځئ.', signInReqDesc: 'ستاسو غوښتنه او د وینه ورکوونکي چیټ باید له خوندي حساب سره تړل شوي وي.',
    donorsPageDesc: 'د وینې ډلې او ښار له مخې مناسب د وینه ورکوونکو کارتونه وګورئ.', liveDirectory: 'ژوندی لیست', deviceCache: 'د وسیلې کیش',
    cancelBtn: 'لغوه کول', messageToLabel: 'پیغام واستوئ', subjectLabel: 'موضوع', messageLabel: 'پیغام', sendingBtn: 'لیږل کېږي…', sendMessageBtn: 'پیغام واستوئ',
    requestsPageDesc: 'فعالې غوښتنې د روغتیایي او بیړني تناظر سره ښودل کېږي.', tryAgain: 'بیا هڅه وکړئ',
    requestsEyebrow: 'LifeLink / بیړني اړتیا', noRequestsDesc: 'بیړنۍ غوښتنې به دلته ښکاره شي کله چې یوه کورنۍ یوه وسپاري.',
    unitSingle: 'واحد درکار', unitPlural: 'واحدونه درکار', requiredByPrefix: 'درکار', openBtn: 'خلاص کړئ',
    donorDetailsLabel: 'د وینه ورکوونکي تفصیلات',
    saveChanges: 'بدلونونه خوندي کړئ',
    prNeedBlood: 'وینه درکاره؟', prRequestBlood: 'د وینې غوښتنه', prRequestBloodDesc: 'روغتیا او بیړنتیا شریک کړئ — مناسب وینه ورکوونکي به خبر شي.',
    prInboxLabel: 'د ځوابونو بکس', prAlertsMessages: 'خبرتیاوې او پیغامونه', prAlertsDesc: 'د وینه ورکوونکو غوښتنې، میچونه، او شخصي خبرې اترې.',
    prFindDonor: 'وینه ورکوونکی ومومئ', prBrowseDesc: 'د وینې ډلې او ځای له مخې تاییدشوي وینه ورکوونکي ومومئ.',
    prNoProfile: 'لا د وینه ورکوونکي پروفایل نشته', prNoProfileDesc: 'د بیړني لټون کې ښکاره شئ — د وینه ورکوونکي په توګه ثبت شئ.',
    prRegisterDonor: 'د وینه ورکوونکي په توګه ثبت شئ', prSignInH1: 'د پروفایل لیدو لپاره ننوتل وکړئ.', prSignInDesc: 'ستاسو د وینه ورکوونکي تفصیلات، خبرتیاوې، او چیټونه د ننوتلو وروسته ښکاره کیږي.',
    donorsEyebrow: 'LifeLink / کشف', yearsLabel: 'کاله', msgBtn: 'پیغام',
    composerToLabel: 'پیغام واستوئ', composerSubjectPlaceholder: 'د وینې د همغږۍ غوښتنه…',
    composerMsgPlaceholder: 'ځان معرفي کړئ او وښيئ چه ستاسو اړتیا څه ده۔ وینه ورکوونکي ته د بریښنالیک خبرداری ورکول کیږي۔',
    liveDataUnavailable: 'د ژوندي وینه ورکوونکي معلومات شته نه دي۔', staleNotice: 'د شبکې د نه شتون پرمهال ستاسو تازه کیش شوي وینه ورکوونکي ښودل کیږي۔',
    noMatchingDonors: 'اوس مهال هیڅ مناسب وینه ورکوونکی نه دی ثبت۔', tryAnotherCity: 'بل ښار هڅه وکړئ یا چه شبکه تازه شي بیا وګورئ۔',
    savingLabel: 'خوندي کیږي…', listeningLabel: 'اورېدل کیږي', readyLabel: 'چمتو', confirmTitle: 'مهرباني وکړئ تایید کړئ', confirmSosBtn: 'د SOS تایید کړئ',
    familySendSos: 'د کورنۍ SOS واستوئ', familySignInSosMsg: 'د کورنۍ SOS کارولو دمخه ننوځئ.', familySignInSendSos: 'د کورنۍ SOS لیږلو دمخه ننوځئ.',
    familySosSent: 'SOS ستاسو کورنۍ ته ولېږل شو.', familySosError: 'SOS ونشو لیږل. که خطر بیړنی وي نو محلي بیړني خدماتو ته زنګ ووهئ.', inboxSignInBtn: 'ننوتل',
    msgEyebrow: 'LifeLink / پیغامونه', msgConversationsTitle: 'خبرې اترې.', msgConversationsDesc: 'د وینه ورکوونکو سره ستاسو د ټکټ پر بنسټ پیغامونه. هره خبره شخصي او ثبت شوې ده.',
    msgEmptyTitle: 'تر اوسه هیڅ خبرې اترې نشته.', msgEmptyDesc: 'شته وینه ورکوونکو ته لاړ شئ او په هر کارت کې پیغام کلیک کړئ.', msgWithPrefix: 'سره',
    msgLoadError: 'خبرې اترې نشوې پورته کیدلی.', msgBackToMessages: '← پیغامونه', msgThreadEmpty: 'تر اوسه هیڅ پیغام نشته. لاندې خبرې پیل کړئ.',
    msgReplyPlaceholder: 'خپل ځواب ولیکئ… وینه ورکوونکي ته بریښنالیک خبرداری ورکول کیږي.', msgSending: 'لیږل کېږي…', msgSendReply: 'ځواب واستوئ', msgReplyError: 'ځواب ونشو لیږل.',
    aiNewChat: 'نوی چیټ', aiConversationsLabel: 'خبرې اترې', aiNoConversations: 'تر اوسه هیڅ خبرې اترې نشته', aiDeleteTitle: 'ړنګول',
    aiEmergencyTitle: '🚨 بیړنی حالت؟', aiEmergencyBody: 'د ساه اخیستلو ستونزه، د سینې درد، سخته وینه بهیدل — 1122 ته زنګ ووهئ یا نږدې روغتون ته ورشئ.',
    aiPrivacyNote: '🔒 په دې چیټ کې نوم، پیژندپاڼه، تلیفون یا پته شریک نکړئ.', aiMenuAria: 'مینو',
    aiTopbarName: 'LifeLink روغتیایی مرستیال', aiTopbarSub: 'یوازې عمومي لارښود · تشخیص نه دی',
    aiWelcomeBody: 'خپل نښې نښانې ووایاست — پښتو، انګلیسي، یا هره ژبه.\nزه به یوازې خوندي عمومي لارښود درکړم. دا تشخیص نه دی.',
    aiChip1: '🌡️ تبه او سر خوږی', aiChip2: '💪 د لاس درد', aiChip3: '🩸 د وینې ورکړه', aiChip4: '❤️ د سینې درد', aiChip5: '👶 ماشوم ته تبه', aiChip6: '💉 د شکر کنټرول',
    aiChip1Prompt: 'زه تبه لرم او سر مې خوږیږي، څه وکړم؟', aiChip2Prompt: 'زما کیڼ لاس خوږیږي، ایا دا جدي دی؟', aiChip3Prompt: 'د وینې ورکړې لپاره کوم شرایط دي؟', aiChip4Prompt: 'زما سینه خوږیږي، څه وکړم؟', aiChip5Prompt: 'زما ماشوم ته تبه ده، په کور کې څه وکړم؟', aiChip6Prompt: 'د شکر (ذیابیطس) کنټرول لپاره لارښوونې راکړئ',
    aiInputPlaceholder: 'خپل نښه یا روغتیایي پوښتنه ولیکئ… (پښتو / انګلیسي)', aiSendTitle: 'واستوئ (Enter)',
    aiDisclaimer: 'LifeLink روغتیایي AI · یوازې عمومي معلومات · تل له وړ ډاکټر سره مشوره وکړئ · بیړنۍ: 1122',
    aiErrorMessage: 'مرستیال اوس مهال شتون نلري. که نښې سختې وي نو سمدلاسه ډاکټر یا بیړني پاملرنې ته زنګ ووهئ.',
    hospEyebrow: 'LifeLink / د پاملرنې لیست', hospH1: 'روغتونونه، پرته له اټکل نه.', hospLead: 'د سفر دمخه بیړني میزونه، د وینې بانک ظرفیت، او وروستی راپور وګورئ.',
    hospLiveNote: 'تازه والی ژوندی وګ کتل شو', hospCacheNote: 'یوازې لوستلو کیش', hospSearchLabel: 'روغتونونه ولټوئ', hospSearchPlaceholder: 'نوم، ښار، یا سیمه', hospRefreshBtn: 'لیست تازه کړئ',
    hospLoadError: 'د روغتون لیست ونشو پورته کیدلی.', hospEmptyTitle: 'دې لټون سره هیڅ ادارې سره سمون نلري.', hospEmptyDesc: 'یو ښار هڅه وکړئ یا بشپړ لیست وکاروئ.',
    hospLastReported: 'وروستی راپور', hospEmergencyDesk: 'بیړنی میز', hospContactFacility: 'له ادارې سره اړیکه ونیسئ', hospBedCapacity: 'د تخت ظرفیت', hospNotReported: 'راپور نه دی شوی',
    hospAvailableSuffix: 'شته', hospOxygen: 'اکسیجن', hospCheckBeforeTravel: 'د سفر دمخه وګورئ',
    hospCapacityNotReported: 'ظرفیت نه دی راپور شوی', hospCapacityAvailable: 'ظرفیت شته', hospCapacityLimited: 'ظرفیت محدود',
    hospGetDirections: 'لار ومومئ', hospCallDesk: 'میز ته زنګ ووهئ', hospMarkUnavailable: 'نشتوالی نښه کړئ', hospMarkAvailable: 'شتون نښه کړئ', hospSignInUpdate: 'د تازه کولو لپاره ننوځئ',
    hospDefaultName: 'روغتون', hospDefaultAddress: 'پته نه ده ورکړل شوې', hospUpdateError: 'شتون ونشو تازه کیدلی. بیا هڅه وکړئ.', hospDefaultCity: 'پاکستان',
    elderEyebrow: 'LifeLink / د ډیر عمر پالنه', elderH1: 'د درملو یو نرم معمول.', elderLead: 'د درمل کارونکي شخص او د کتنې کوونکي کورنۍ غړي لپاره لوی، روښانه ګامونه.',
    elderToday: 'نن', elderOfWord: 'د', elderDosesMarked: 'دوزونه اخیستل شوي نښه شوي', elderSignInNotice: 'خپل شخصي د درملو مهال ویش پورته کولو او پرمختګ خوندي کولو لپاره ننوځئ.',
    elderLoadError: 'ستاسو د درملو مهال ویش ونشو پورته کیدلی.', elderOfflineNotice: 'تاسو آفلاین یاست. دا د دې وسیلې کیش شوی مهال ویش دی؛ د اخیستل شوي تازه کولو لپاره اتصال ته اړتیا وي.',
    elderEmptyTitle: 'تر اوسه هیڅ د درملو یادونه نشته.', elderEmptyDesc: 'لاندې راتلونکی درمل اضافه کړئ ترڅو ټول حلقه پلان پوه شي.', elderSetTime: 'وخت ټاکئ',
    elderTakenLabel: 'اخیستل شوی', elderMarkTaken: 'اخیستل شوی نښه کړئ', elderMarkTakenDose: 'دوز اخیستل شوی نښه کړئ', elderDosesTodayLabel: 'نننۍ دوزونه', elderRemoveBtn: 'لرې کړئ', elderRemoveConfirmTitle: 'یادونه لرې کړئ؟', elderRemoveConfirmBody: 'دا د درملو یادونه او د هغې تاریخ به تل لپاره حذف شي.', elderRemoveConfirmBtn: 'هو، لرې کړئ', elderVoiceSafety: 'غږ چمتو خوندیتوب', elderNeedHelp: 'اوس مرستې ته اړتیا لرئ؟',
    elderMedNote: 'د درملو وخت په یاد ولرئ', elderFamilyNotifyNote: 'د مرستې لپاره کورنۍ خبر کړئ', elderTakenSmall: 'اخیستل شوی', elderPendingSmall: 'پاتې',
    elderSosDesc: '"SOS" ووایاست یا تڼۍ وکاروئ. LifeLink به ستاسو کورنۍ ته له خبرتیا لیږلو دمخه تایید وغواړي.',
    elderListeningSos: 'د SOS لپاره اوریدل کیږي…', elderActivateSos: 'غږیز SOS فعال کړئ', elderBuildPlan: 'پلان جوړ کړئ', elderAddReminder: 'یادونه اضافه کړئ',
    elderAddReminderDesc: 'د نسخې کې لیکل شوی نوم او ساده وخت وکاروئ.', elderSignInHint: 'د یادونو خوندي کولو او دوزونو تعقیب لپاره ننوځئ.',
    elderMedName: 'د درمل نوم', elderDosage: 'اندازه', elderDosagePlaceholder: '۱ ګولۍ', elderFrequency: 'کثرت',
    elderFreqDaily: 'ورځنی', elderFreqTwice: 'ورځ کې دوه ځله', elderFreqWeekly: 'اونیز', elderFreqAsNeeded: 'د اړتیا له مخې', elderTime: 'وخت',
    elderAdding: 'اضافه کیږي…', elderAddReminderBtn: 'یادونه اضافه کړئ', elderSosConfirmTitle: 'د کورنۍ SOS ولیږئ؟',
    elderSosConfirmBody: 'دا به ستاسو LifeLink کورنۍ حلقه خبره کړي. که خطر یا سخته نښه وي نو سمدلاسه بیړني خدمتونه وکاروئ.',
    elderValidationMsg: 'نوم، اندازه، او وخت اضافه کړئ.', elderSignInSaveMsg: 'د درملو مهال ویش خوندي کولو لپاره ننوځئ.', elderSaveError: 'یادونه ونشوه خوندي کیدلی. بیا هڅه وکړئ.',
    elderSignInTakenMsg: 'د اخیستل شوي دوز ثبت کولو لپاره ننوځئ.', elderTakenError: 'دا دوز ونشو ثبت کیدلی. بیا هڅه وکړئ.',
    elderNoSosPhrase: 'هیڅ د SOS جمله ونه اورول شوه. بیا هڅه وکړئ یا د تایید تڼۍ وکاروئ.',
    familyEyebrow: 'LifeLink / کورنۍ حلقه', familyH1: 'هغه خلک چې ځواب ورکوي.', familyLead: 'وټاکئ چې څوک خبرتیاوې ترلاسه کوي، تاسو څه شریکوئ، او کله ډله ییز زنګ دنده پر غاړه واخلي.',
    familyCircleMembers: 'د حلقې غړي', familyLoadError: 'ستاسو کورنۍ حلقه ونشوه پورته کیدلی.', familySignInNotice: 'خپله شخصي کورنۍ حلقه پورته کولو او خبرتیاوې لیږلو لپاره ننوځئ.',
    familyDefaultMemberName: 'د کورنۍ غړی', familyDefaultRelation: 'د باور اړیکه',
    familyYourCircle: 'ستاسو حلقه', familyPrivateDefault: 'د پیل په توګه شخصي', familyStartTrusted: 'له یو باوري کس سره پیل وکړئ',
    familyEmptyTitle: 'تر اوسه هیڅ کورنۍ غړی نشته.', familyEmptyDesc: 'د خوندیتوب خبرتیا ترلاسه کولو لپاره یو باوري کس بلنه ورکړئ.', familyReadyAlerts: 'د خبرتیاوو ترلاسه کولو لپاره چمتو',
    familyHandoffBtn: 'زنګ لیږدول', familyHandingOff: 'لیږدول کیږي…', familyAllowLocation: 'موقعیت ته اجازه ورکړئ',
    familyLocationControls: 'د موقعیت کنترولونه', familyShareNeeded: 'یوازې هغه شریک کړئ چې اړین دی.',
    familyLocationDesc: 'ستاسو ژوندی موقعیت تر هغه وخته بند دی چې تاسو یې شریکولو ته غوره کړئ. دا امستنه نویو SOS خبرتیاوو ته کاریږي.',
    familyLocationOn: 'د موقعیت شریکول فعال دي', familyLocationOff: 'د موقعیت شریکول غیرفعال دي',
    familyLocationOnDesc: 'ستاسو حلقه کولی شي ستاسو موندلو ځای د خبرتیا پر مهال وګوري.', familyLocationOffDesc: 'SOS به ستاسو ژوندی موقعیت شامل نه کړي.',
    familyRecentAlerts: 'وروستۍ خبرتیاوې', familyNoAlerts: 'دې حلقه کې تر اوسه هیڅ خبرتیا نشته.', familyAlertFallback: 'کورنۍ خبرتیا', familyRecently: 'وروستیو کې',
    familyGrowCircle: 'حلقه پراخه کړئ', familyInviteTitle: 'یو باوري خپلوان بلنه ورکړئ.', familyInviteDesc: 'کله چې تاسو کورنۍ SOS پیل کړئ نو دوی ته به بیړنۍ خبرتیا بریښنالیک ورسیږي.',
    familySignInActions: 'د بلنې، زنګ، یا کورنۍ خبرتیاوو لیږلو لپاره ننوځئ.', familyNameLabel: 'نوم', familyRelation: 'اړیکه',
    familyRelParent: 'مور یا پلار', familyRelSibling: 'ورور یا خور', familyRelSpouse: 'میرمن یا میړه', familyRelFriend: 'ملګری', familyRelCaregiver: 'پالونکی',
    familyEmailLabel: 'بریښنالیک', familyEmailPlaceholder: 'name@example.com', familySendingInvite: 'لیږل کېږي…', familySendInviteBtn: 'بلنه واستوئ',
    familySosConfirmTitle: 'خپلې حلقې ته خبرتیا ولیږئ؟', familySosWithLocation: 'ستاسو SOS به ستاسو ژوندی موقعیت شامل کړي.',
    familySosWithoutLocation: 'ستاسو SOS به ستاسو ژوندی موقعیت شامل نه کړي.', familyRespondNote: 'ستاسو کورنۍ کولی شي د LifeLink له لارې ځواب ووایي.',
    familySignInInvite: 'د کورنۍ غړي بلنې لپاره ننوځئ.', familyInviteSent: 'بلنه بریښنالیک ولیږل شو.', familyInviteError: 'بلنه ونشوه لیږل. بیا هڅه وکړئ.',
    familySignInLocation: 'د موقعیت اجازو تازه کولو لپاره ننوځئ.', familyLocationError: 'د موقعیت اجازه ونشوه تازه کیدلی.',
    familySignInHandoff: 'د ډلهییز زنګ لیږدولو دمخه ننوځئ.', familyHandoffSentPrefix: 'ډلهییز زنګ لیږد واستول شو', familyHandoffError: 'ډلهییز زنګ لیږد ونشو لیږل.',
    familyLocationDenied: 'د موقعیت لاسرسی رد شو، نو SOS پرته له موقعیت لیږل شو.',
    offEyebrow: 'LifeLink / د وسیلې چمتووالی', offH1: 'کله چې سیګنال چوپ شي.', offLead: 'اړین شیان لیدلي وساتئ، پوه شئ چې څه کیش شوي، او د حساس بدلون دمخه بیا اتصال ونیسئ.',
    offOnline: 'تاسو آنلاین یاست', offOffline: 'تاسو آفلاین یاست', offOnlineDesc: 'ژوندي اقدامات شته دي.', offOfflineDesc: 'یوازې لوستلو وړ کیش شوې پاملرنه شته ده.',
    offDonorCache: 'د وینه ورکوونکي کیش', offDonorSingular: 'وینه ورکوونکی', offDonorPlural: 'وینه ورکوونکي', offDonorCacheDesc: 'دې وسیله کې خوندي وروستي وینه ورکوونکي کارتونه.', offViewDonors: 'وینه ورکوونکي وګورئ',
    offMedicineCache: 'د درملو کیش', offReminderSingular: 'یادونه', offReminderPlural: 'یادونې', offMedicineCacheDesc: 'کیش شوی د درملو مهال ویش، د اخیستلو حالت سره.', offOpenSchedule: 'مهال ویش خلاص کړئ',
    offBeforeTravel: 'د سفر دمخه', offPlanH2: 'یو کوچنی پلان یو سخت شیبه مخنیوی کوي.',
    offStep1Title: 'وروستی مهال ویش خلاص کړئ', offStep1Desc: 'د درملو کیش نه د دوز وختونه تایید کړئ.',
    offStep2Title: 'د روغتون لاره خوندي کړئ', offStep2Desc: 'لارښوونو ته اتصال ته اړتیا ده، نو د وتلو دمخه یې خلاص کړئ.',
    offStep3Title: 'د حساس کړنو لپاره بیا اتصال ونیسئ', offStep3Desc: 'SOS، بلنې، شتون، او اخیستل شوي تازه کولو یوازې د خوندي سرور له لارې لیږل کیږي.',
    offPrivacyTitle: 'د دې وسیلې محرمیت', offPrivacyH2: 'کیش شوي معلومات محلي پاتې کیږي.',
    offPrivacyDesc: 'LifeLink د وینه ورکوونکي کارتونه او د درملو یادونې په دې براوزر کې خوندي کوي ترڅو د سیګنال پرته هم د پاملرنې پلان ګټور پاتې شي. کیش لرې کولو لپاره دا براوزر پاک کړئ.',
    offClearCache: 'محلي کیش پاک کړئ', offClearedMsg: 'محلي د وینه ورکوونکي او درملو کیش پاک شو.',
    inboxEyebrow: 'LifeLink / د ځوابونو بکس', inboxH1: 'خبرتیاوې، میچونه، او پیغامونه.',
    inboxLead: 'وینه ورکوونکي دلته غوښتنې ګوري. غوښتونکي دلته منل شوي میچونه او نوي شخصي چیټ پیغامونه ګوري.',
    inboxOpenChats: 'شخصي چیټونه خلاص کړئ', inboxDonorAlerts: 'د وینه ورکوونکي خبرتیاوې', inboxRequestsMatch: 'هغه غوښتنې چې تاسو سره سمون لري', inboxUnitsSuffix: 'واحد(ونه)',
    inboxAccept: 'ومنئ او خبرې وکړئ', inboxDecline: 'شتون نلري', inboxNoAlerts: 'اوس مهال هیڅ د وینه ورکوونکي خبرتیا نشته. کله چې مناسب غوښتنه راشي LifeLink به تاسو خبر کړي.',
    inboxAppNotifs: 'د اپلیکیشن دننه خبرتیاوې', inboxKeepClose: 'مهم شیبې نږدې وساتئ.', inboxMarkRead: 'لوستل شوی نښه کړئ', inboxNoNotifs: 'تر اوسه هیڅ خبرتیا نشته.',
    inboxSignInH1: 'د خبرتیاوو لیدو لپاره ننوځئ.', inboxSignInDesc: 'منل شوي میچونه، د وینه ورکوونکي غوښتنې، او نوي چیټ پیغامونه دلته ښکاره کیږي.',
    inboxLoadError: 'خبرتیاوې اوس مهال شتون نلري.', inboxRespondError: 'دا ځواب ونشو خوندي کیدلی.',
    roomsEyebrow: 'LifeLink / شخصي پاملرنې خونې', roomsH1: 'په آرامۍ سره همغږي وکړئ.', roomsLead: 'یوازې منل شوي وینه ورکوونکي-غوښتونکي میچونه کولی شي شخصي چیټ خونې ته ننوځي.',
    roomsBackAlerts: 'خبرتیاوو ته بیرته', roomsPrivateMatch: 'شخصي میچ', roomsOpenChat: 'چیټ خلاص کړئ',
    roomsEmpty: 'تر اوسه هیڅ شخصي میچ خونه نشته. د وینه ورکوونکي خبرتیا ومنئ یا انتظار وکړئ چې غوښتونکی ستاسو ځواب ومني.',
    roomsAccessEyebrow: 'LifeLink / شخصي چیټ', roomsSignInH1: 'د چیټونو خلاصولو لپاره ننوځئ.',
    roomChatBackLink: 'شخصي پاملرنې خونې', roomChatDefaultTitle: 'شخصي میچ چیټ', roomChatAlertsBtn: 'خبرتیاوې', roomChatYou: 'تاسو',
    roomChatEmpty: 'تر اوسه هیڅ پیغام نشته. د روغتون توضیحات تایید کړئ او په خوندي ډول همغږي وکړئ.', roomChatPlaceholder: 'روښانه، درناوي پیغام وليکئ…',
    roomChatSend: 'ولېږئ', roomChatSignInH1: 'دې خونې خلاصولو لپاره ننوځئ.', roomChatSendError: 'پیغام ونشو لیږل شوی.',
  },
  sd: {
    find: 'رت ڳوليو', request: 'رت جي درخواست', assistant: 'صحت AI', signIn: 'سائن اِن / لاگ اِن',
    eyebrow: 'پاڪستان / مدد نيٽ ورڪ', hero: 'سٺا ماڻهو، صحيح وقت.', description: 'LifeLink ايمرجنسي وقت خاندانن کي مناسب رت ڏيندڙن سان ڳنڍي ٿو.',
    browse: 'دستياب رت ڏيندڙ', start: 'درخواست شروع ڪريو', donors: 'دستياب رت ڏيندڙ', requests: 'فعال درخواستون',
    viewAll: 'سڀ ڏسو', privacy: 'محفوظ ميچ ٿيڻ تائين رابطي جا تفصيل لڪل رهن ٿا.',
    askTitle: 'احتياط سان پڇو، صاف سمجهو.', askDescription: 'پنهنجي صحت جي تڪليف پنهنجي ٻولي ۾ لکو. هي مددگار رڳو عام معلومات ڏئي ٿو.',
    send: 'مددگار کان پڇو', placeholder: 'مثال: ڪيلا کائڻ کان پوءِ پيٽ ۾ سور ۽ گئس آهي…', doctor: 'هميشه قابل ڊاڪٽر سان صلاح ڪريو.',
    loading: 'لائيو ڊيٽا لوڊ ٿي رهي آهي…', unavailable: 'لائيو ڊيٽا موجود ناهي.', noDonors: 'هن وقت مناسب رت ڏيندڙ موجود ناهي.', noRequests: 'هن وقت ڪا فعال درخواست ناهي.',
    navDonors: 'رت ڏيندڙ', navHospitals: 'اسپتال', navElderCare: 'بزرگن جي سنڀال', navFamily: 'خاندان', navMessages: 'پيغام', navAdmin: 'ايڊمن',
    onlineStatus: 'آن لائن', offlineStatus: 'آف لائن',
    notifications: 'اطلاع', markAllRead: 'سڀ پڙهيل نشان ڪريو', allCaughtUp: 'سڀ پڙهي ورتو ✓', viewAllAlerts: 'سڀ اطلاع ڏسو →',
    footerBrand: 'LifeLink رت ايمرجنسي', footerTag: 'پاڪستان لاءِ پرائيويسي اول رابطو', offlinePlan: 'آف لائن سنڀال منصوبو',
    heroPill: 'پاڪستان ريسپانس نيٽ ورڪ — لائيو', heroH1a: 'هڪ جان بچايو.', heroH1b: 'هاڻي.',
    heroLead: 'LifeLink ڪجهه دقيقن ۾ خاندانن کي موزون رت ڏيندڙن سان ڳنڍي ٿو — هر قدم تي پرائيويسي ۽ عزت سان.',
    browseDonors: 'رت ڏيندڙ ڏسو', trustedBy: 'اعتماد رکن ٿا', donorsCount: 'رت ڏيندڙ', citiesCount: 'شهر', responseCount: 'جواب', privateCount: 'نجي',
    networkLive: 'لائيو — پاڪستان', networkUptime: 'نيٽ ورڪ 24/7 آن لائن',
    f1Title: 'ايندڙ محفوظ قدم ڳوليو', f1Body: 'رت جو گروپ، دستيابي، لائق ٿيڻ، ۽ مقام هڪ هنڌ واضح رهن ٿا.',
    f2Title: 'سڄي گروپ جي سنڀال', f2Body: 'جڏهن دٻاءُ وڌيڪ هجي ته دوائون، خاندان جا الرٽ، اسپتال، ۽ ڪالون ويجهو رکو.',
    f3Title: 'ڊيزائن ذريعي پرائيويسي',
    card1Label: '01 / اسپتال', card1Title: 'ڄاڻو ته سنڀال ڪٿي تيار آهي.', card1Body: 'ايمرجنسي صلاحيت جو موازنو ڪريو، صحيح ڊيسڪ کي ڪال ڪريو ۽ رستو کوليو.', card1Link: 'ڊاريڪٽري کوليو →',
    card2Label: '02 / بزرگن جي سنڀال', card2Title: 'هر خوراڪ آسان ڪريو.', card2Body: 'سادي ياددهاني، خوراڪ ٽريڪنگ ۽ آواز مددگار SOS.', card2Link: 'دوا منصوبو کوليو →',
    card3Label: '03 / خاندان جو حلقو', card3Title: 'پنهنجن کي ويجهو رکو.', card3Body: 'صحيح مقام جو اشارو موڪليو، الرٽ موڪليو، گروپ ڪال منتقل ڪريو.', card3Link: 'خاندان جو حلقو کوليو →',
    offlineReady: 'آف لائن تيار', offlineTitle: 'سنڀال ڪمزور سگنل تي بہ نه رکي.', offlineBody: 'رت ڏيندڙ ۽ دوا جو ڊيٽا هن ڊوائيس تي دستياب رهي سگهي ٿو.', viewOffline: 'آف لائن پينل ڏسو',
    careNetwork: 'سنڀال نيٽ ورڪ', siShowEyebrow: 'پاڪستان / سنڀال نيٽ ورڪ', siShowH1: 'سٺي سنڀال صحيح رابطي سان شروع ٿئي ٿي.',
    siShowP: 'رت ڳولڻ، خاندان جي مدد، ۽ هر اهم لمحي ۾ ايندڙ محفوظ قدم کڻڻ جو پرسڪون طريقو.',
    siFeat1Title: 'رت ڏيندڙ ڳوليو', siFeat1Sub: 'تصديق ٿيل، موزون ميچ', siFeat2Title: 'گڏ سنڀال', siFeat2Sub: 'دوائون، اسپتال، خاندان',
    siPrivate: 'ڊيزائن ذريعي نجي', siAvailable: 'جڏهن ضرورت هجي دستياب',
    siPanelEyebrow: 'ڀلي ڪري آيا', siBack: 'گهر ڏانهن واپس', siH2: 'LifeLink ۾ سائن اِن ڪريو.', siP: 'پنهنجي رت ۽ سنڀال ڊيشبورڊ ڏانهن وڃو.',
    siTrust: 'توهان جو اڪائونٽ توهان جي سنڀال جي حلقي کي هڪ محفوظ هنڌ رکي ٿو.',
    suShowEyebrow: 'ريسپانس نيٽ ورڪ ۾ شامل ٿيو', suShowH1: 'توهان جي ڪري ڪو وقت تي مدد پائي سگهي ٿو.',
    suShowP: 'رت جو عطيو ڏيڻ، مدد گهرڻ، ۽ پنهنجن کي ويجهو رکڻ لاءِ هڪ محفوظ پروفائل ٺاهيو.',
    suFeat1Title: 'اعتماد سان عطيو ڏيو', suFeat1Sub: 'لائق ٿيڻ واضح رهي ٿو', suFeat2Title: 'سنڀال ويجهو رکو', suFeat2Sub: 'خاندان ۽ دوا جي مدد',
    suPrivate: 'ڊيزائن ذريعي نجي', suFor: 'پاڪستان لاءِ ٺهيل',
    suPanelEyebrow: 'نئون آهيو؟', suBack: 'گهر ڏانهن واپس', suH2: 'پنهنجو LifeLink اڪائونٽ ٺاهيو.', suP: 'پنهنجي حلقي لاءِ هڪ محفوظ، پرسڪون سنڀال نيٽ ورڪ ۾ شامل ٿيو.',
    suTrust: 'توهان جو پروفائل محفوظ ۽ توهان جي ڪنٽرول ۾ رهي ٿو.',
    dbEyebrow: 'LifeLink / ڊيشبورڊ', welcomeBack: 'ڀلي ڪري آيا،', dbSub: 'توهان جو رت ڏيندڙ نيٽ ورڪ — پاڪستان ۾ لائيو.',
    reqBloodBtn: 'رت جي درخواست', browseDonorsBtn: 'رت ڏيندڙ ڏسو', messagesBtn: 'پيغام',
    bloodGroupLabel: 'رت جو گروپ', requestsRespondedLabel: 'جواب ڏنيل درخواستون', livesImpactedLabel: 'متاثر زندگيون', cityLabel: 'شهر',
    donorStatusTitle: 'رت ڏيندڙ جي حيثيت', notRegistered: 'اڃا رت ڏيندڙ طور رجسٽرڊ ناهيو.', registerNow: 'هاڻي رجسٽر ڪريو',
    availableEmergency: 'ايمرجنسي لاءِ دستياب', onStandby: 'اسٽينڊ بائي تي', manageProfile: 'پروفائل منظم ڪريو →',
    activeMatchesTitle: 'فعال ميچ', noActiveMatches: 'هاڻي ڪو فعال ميچ روم ناهي.', createRequest: 'درخواست ٺاهيو', matchRoomLabel: 'ميچ روم',
    recentAlertsTitle: 'تازيون اطلاعون', seeAll: 'سڀ ڏسو →', allCaughtUpAlerts: 'توهان جون سڀ اطلاعون پڙهيل آهن.',
    hospitalsLabel: 'اسپتال', hospitalsDesc: 'پنهنجي ويجهي ايمرجنسي سنڀال ڳوليو',
    elderCareLabel: 'بزرگن جي سنڀال', elderCareDesc: 'دوا ياددهاني ۽ SOS',
    familyCircleLabel: 'خاندان جو حلقو', familyCircleDesc: 'پنهنجن کي ويجهو رکو',
    healthAILabel: 'صحت AI', healthAIDesc: 'لائقيت ۽ علامتن بابت پڇو',
    signInDash: 'ڊيشبورڊ ڏسڻ لاءِ سائن اِن ڪريو.', signInDashBody: 'توهان جي رت ڏيندڙ جي حيثيت، ميچ ۽ اطلاعون هتي ظاهر ٿين ٿيون.',
    donateTitle: 'اعتماد سان عطيو ڏيو.', donateSubtitle: 'خود اسڪرين ڪريو، پنهنجي رت ڏيندڙ جي تفصيل شيئر ڪريو ۽ چونڊيو ڪڏهن جواب ڏئي سگهو ٿا.',
    stepScreen: 'اسڪرين', stepProfile: 'پروفائل', stepReady: 'تيار',
    step1Title: 'قدم ۱ / فوري اهليت چيڪ', step1Desc: 'هي صرف رهنمائي آهي؛ تربيت يافته بلڊ بينڪ عملو آخري فيصلو ڪري ٿو.',
    ageLabel: 'عمر', lastDonationLabel: 'آخري عطيي جي تاريخ', healthyCheck: 'مان اڄ ٺيڪ آهيان ۽ ڪا فعال بيماري ناهي',
    checkingElig: 'اهليت چيڪ ٿي رهي آهي…', continueSafely: 'محفوظ طريقي سان جاري رکو',
    step2Title: 'قدم ۲ / رت ڏيندڙ پروفائل', step2Desc: 'رابطي جا تفصيل قبول ٿيل ميچ روم تائين محفوظ رهن ٿا.',
    fullNameLabel: 'پورو نالو', provinceLabel: 'صوبو', areaLabel: 'علائقو', phoneLabel: 'فون', prefContactLabel: 'پسنديده رابطو',
    availCheck: 'مان ايمرجنسي درخواستن جو جواب ڏئي سگهان ٿو',
    creatingProfile: 'پروفائل ٺهي رهيو آهي…', createDonorProfile: 'رت ڏيندڙ پروفائل ٺاهيو',
    readyToHelp: 'توهان مدد لاءِ تيار آهيو.', openMyProfile: 'منهنجو پروفائل کوليو', viewAlertsBtn: 'اطلاعون ڏسو',
    beforeDonate: 'عطيو ڏيڻ کان اڳ', donateTip1: 'پاڻي پيو ۽ آرام ڪريو.', donateTip2: 'سڃاڻپ جو دستاويز آڻيو.',
    donateTip3: 'تربيت يافته عملو اهليت جي تصديق ڪندو.', donateTip4: 'عوامي چيٽ ۾ حساس تفصيل نه ڏيو.',
    signInToRegister: 'رجسٽر ڪرڻ کان اڳ سائن اِن ڪريو.', signInToRegisterDesc: 'هر رت ڏيندڙ پروفائل هڪ محفوظ اڪائونٽ سان ڳنڍيل آهي.',
    requestTitle: 'صحيح مدد جي درخواست ڪريو.', requestDesc: 'تفصيل شيئر ڪريو — اسان توهان جي شهر ۾ موزون، دستياب رت ڏيندڙ فوري ڳوليندا سين.',
    privateMatching: 'نجي ميچنگ', stepDetails: 'تفصيل', stepMatch: 'ميچ', stepChat: 'چيٽ',
    patientDetails: 'مريض جا تفصيل', patientDetailsDesc: 'صرف اها معلومات شيئر ڪريو جيڪا رت ڏيندڙ کي عمل ڪرڻ لاءِ گهربل هجي.',
    patientNameLabel: 'مريض جو نالو', unitsNeeded: 'گهربل يونٽ', emergencyLevelLabel: 'ايمرجنسي سطح',
    hospitalNameLabel: 'اسپتال جو نالو', areaOrSector: 'علائقو / سيڪٽر', requiredByLabel: 'ڪڏهن تائين گهربل آهي', dateTimeHint: 'مستقبل جي تاريخ ۽ وقت چونڊيو.',
    attendantName: 'همراهه جو نالو', attendantPhone: 'همراهه جو فون', additionalNotes: 'اضافي نوٽس', optionalLabel: '(اختياري)',
    findDonors: 'موزون رت ڏيندڙ ڳوليو →', searchingDonors: 'موزون رت ڏيندڙ ڳولجي رهيا آهن…',
    whatHappensNext: 'اڳتي ڇا ٿيندو؟', nextStep1: 'LifeLink توهان جي شهر ۾ موزون، دستياب رت ڏيندڙ ڳولي ٿو.', nextStep2: 'توهان هڪ رت ڏيندڙ چونڊيو ۽ هڪ نجي پيغام کوليو.', nextStep3: 'رت ڏيندڙ کي فوري اي ميل اطلاع ملي ٿي.', nextStep4: 'محفوظ طريقي سان رابطو ڪريو — رت ڏيڻ کان اڳ اسپتال بلڊ بينڪ ۾ تصديق ڪريو.',
    criticalRequest: '⚠ نازڪ درخواست', criticalDesc: 'جان خطري ۾ وجهندڙ ايمرجنسي صورتن ۾ پنهنجي شهر جي بلڊ بينڪ ۽ اسپتال ايمرجنسي ڊيسڪ کي سڌو ڪال ڪريو.',
    editDetails: 'تفصيل تبديل ڪريو', availableLabel: 'دستياب', standbyLabel: 'اسٽينڊ بائي',
    signInReq: 'رت جي درخواست لاءِ سائن اِن ڪريو.', signInReqDesc: 'توهان جي درخواست ۽ رت ڏيندڙ چيٽ هڪ محفوظ اڪائونٽ سان ڳنڍيل هجڻ گهرجي.',
    donorsPageDesc: 'رت جي گروپ ۽ شهر موجب موزون رت ڏيندڙ ڪارڊ ڏسو.', liveDirectory: 'لائيو ڊاريڪٽري', deviceCache: 'ڊوائيس ڪيش',
    cancelBtn: 'منسوخ', messageToLabel: 'پيغام موڪليو', subjectLabel: 'موضوع', messageLabel: 'پيغام', sendingBtn: 'موڪليو پيو وڃي…', sendMessageBtn: 'پيغام موڪليو',
    requestsPageDesc: 'فعال درخواستون اسپتال ۽ فوريت جي سياق سباق سان ظاهر ٿين ٿيون.', tryAgain: 'ٻيهر ڪوشش ڪريو',
    requestsEyebrow: 'LifeLink / فوري ضرورت', noRequestsDesc: 'فوري درخواستون هتي ظاهر ٿينديون جڏهن ڪو خاندان جمع ڪرائيندو.',
    unitSingle: 'يونٽ گهربل', unitPlural: 'يونٽ گهربل', requiredByPrefix: 'گهربل', openBtn: 'کوليو',
    donorDetailsLabel: 'رت ڏيندڙ جي تفصيل',
    saveChanges: 'تبديليون محفوظ ڪريو',
    prNeedBlood: 'رت گهرجي؟', prRequestBlood: 'رت جي درخواست', prRequestBloodDesc: 'اسپتال ۽ فوريت شيئر ڪريو — موافق رت ڏيندڙن کي خبر ملندي.',
    prInboxLabel: 'جواب انباڪس', prAlertsMessages: 'الرٽس ۽ پيغام', prAlertsDesc: 'رت ڏيندڙ درخواستون، ميچ، ۽ نجي چيٽس.',
    prFindDonor: 'رت ڏيندڙ ڳوليو', prBrowseDesc: 'ويجها تصديق ٿيل رت ڏيندڙن کي گروپ ۽ مقام سان ڳوليو.',
    prNoProfile: 'اڃا رت ڏيندڙ پروفائل نه آهي', prNoProfileDesc: 'ايمرجنسي ڳولاءَ ۾ ظاهر ٿيڻ لاءِ رت ڏيندڙ طور رجسٽر ڪريو.',
    prRegisterDonor: 'رت ڏيندڙ طور رجسٽر ڪريو', prSignInH1: 'پروفائل ڏسڻ لاءِ سائن اِن ڪريو.', prSignInDesc: 'توهان جي رت ڏيندڙ تفصيلات، الرٽس، ۽ نجي چيٽس سائن اِن کان پوءِ هتي ظاهر ٿينديون.',
    donorsEyebrow: 'LifeLink / دريافت', yearsLabel: 'سال', msgBtn: 'پيغام',
    composerToLabel: 'پيغام موڪليو', composerSubjectPlaceholder: 'رت جي همڪاري درخواست…',
    composerMsgPlaceholder: 'پنهنجو تعارف ڪرايو ۽ ٻڌايو توهان کي ڇا گهرجي۔ رت ڏيندڙ کي اي ميل اطلاع ملندو۔',
    liveDataUnavailable: 'لائيو رت ڏيندڙ ڊيٽا دستياب ناهي۔', staleNotice: 'نيٽ ورڪ غير دستياب هجڻ دوران توهان جا تازا ڪيش ٿيل رت ڏيندڙ ڏيکاريا پيا وڃن۔',
    noMatchingDonors: 'هاڻي ڪو به موافق رت ڏيندڙ درج ناهي۔', tryAnotherCity: 'ٻيو شهر آزمايو يا جڏهن نيٽ ورڪ تازو ٿئي تڏهن ٻيهر چيڪ ڪريو۔',
    savingLabel: 'محفوظ ٿي رهيو آهي…', listeningLabel: 'ٻڌي رهيو آهي', readyLabel: 'تيار', confirmTitle: 'مهرباني ڪري تصديق ڪريو', confirmSosBtn: 'SOS جي تصديق ڪريو',
    familySendSos: 'خاندان SOS موڪليو', familySignInSosMsg: 'خاندان SOS استعمال ڪرڻ کان اڳ سائن اِن ڪريو.', familySignInSendSos: 'خاندان SOS موڪلڻ کان اڳ سائن اِن ڪريو.',
    familySosSent: 'SOS توهان جي خاندان ڏانهن موڪليو ويو.', familySosError: 'SOS موڪلي نه سگهيو. جيڪڏهن خطرو فوري آهي ته مقامي ايمرجنسي سروسز کي ڪال ڪريو.', inboxSignInBtn: 'سائن اِن',
    msgEyebrow: 'LifeLink / پيغام', msgConversationsTitle: 'ڳالهه ٻولهه.', msgConversationsDesc: 'رت ڏيندڙن سان توهان جا ٽڪيٽ تي ٻڌل پيغام. هر ڳالهه ٻولهه نجي ۽ ٽريڪ ٿيل آهي.',
    msgEmptyTitle: 'اڃا ڪا به ڳالهه ٻولهه ناهي.', msgEmptyDesc: 'موجود رت ڏيندڙن ڏانهن وڃو ۽ ڪنهن به ڪارڊ تي پيغام کي دٻايو.', msgWithPrefix: 'سان',
    msgLoadError: 'ڳالهه ٻولهه لوڊ ٿي نه سگهي.', msgBackToMessages: '← پيغام', msgThreadEmpty: 'اڃا ڪو به پيغام ناهي. هيٺ ڳالهه شروع ڪريو.',
    msgReplyPlaceholder: 'پنهنجو جواب لکو… رت ڏيندڙ کي اي ميل اطلاع ملندي.', msgSending: 'موڪليو پيو وڃي…', msgSendReply: 'جواب موڪليو', msgReplyError: 'جواب موڪلي نه سگهيو.',
    aiNewChat: 'نئون چيٽ', aiConversationsLabel: 'ڳالهيون', aiNoConversations: 'اڃا ڪا به ڳالهه ٻولهه ناهي', aiDeleteTitle: 'ختم ڪريو',
    aiEmergencyTitle: '🚨 ايمرجنسي؟', aiEmergencyBody: 'ساهه کڻڻ ۾ ڏکيائي، سيني ۾ سور، سخت رت وهڻ — 1122 کي ڪال ڪريو يا ويجهي اسپتال وڃو.',
    aiPrivacyNote: '🔒 هن چيٽ ۾ نالو، ID ڪارڊ، فون يا پتو شيئر نه ڪريو.', aiMenuAria: 'مينو',
    aiTopbarName: 'LifeLink صحت مددگار', aiTopbarSub: 'صرف عام رهنمائي · تشخيص ناهي',
    aiWelcomeBody: 'پنهنجي علامت ٻڌايو — سنڌي، انگريزي، يا ڪنهن به ٻولي ۾.\nمان صرف محفوظ عام رهنمائي ڏيندس. هي تشخيص ناهي.',
    aiChip1: '🌡️ بخار ۽ سر درد', aiChip2: '💪 هٿ ۾ درد', aiChip3: '🩸 رت جو عطيو', aiChip4: '❤️ سيني ۾ درد', aiChip5: '👶 ٻار کي بخار', aiChip6: '💉 شگر ڪنٽرول',
    aiChip1Prompt: 'مون کي بخار آهي ۽ سر ۾ سور آهي، ڇا ڪريان؟', aiChip2Prompt: 'منهنجي کاٻي هٿ ۾ سور آهي، ڇا اهو سنگين آهي؟', aiChip3Prompt: 'رت جو عطيو ڏيڻ لاءِ ڪهڙيون گهرجون آهن؟', aiChip4Prompt: 'منهنجي سيني ۾ سور آهي، ڇا ڪريان؟', aiChip5Prompt: 'منهنجي ٻار کي بخار آهي، گهر ۾ ڇا ڪريان؟', aiChip6Prompt: 'شگر (ذیابيطس) ڪنٽرول ڪرڻ لاءِ صلاحون ڏيو',
    aiInputPlaceholder: 'پنهنجي علامت يا صحت جو سوال لکو… (سنڌي / انگريزي)', aiSendTitle: 'موڪليو (Enter)',
    aiDisclaimer: 'LifeLink صحت AI · صرف عام معلومات · هميشه لائق ڊاڪٽر سان صلاح ڪريو · ايمرجنسي: 1122',
    aiErrorMessage: 'مددگار هن وقت موجود ناهي. جيڪڏهن علامتون سخت آهن ته فوري طور تي ڊاڪٽر يا ايمرجنسي سنڀال سان رابطو ڪريو.',
    hospEyebrow: 'LifeLink / سنڀال ڊاريڪٽري', hospH1: 'اسپتالون، بغير اندازي جي.', hospLead: 'سفر کان اڳ ايمرجنسي ڊيسڪ، بلڊ بئنڪ گنجائش، ۽ آخري تازه ڪاري ڏسو.',
    hospLiveNote: 'تازگي لائيو چيڪ ٿيل', hospCacheNote: 'صرف پڙهڻ لائق ڪيش', hospSearchLabel: 'اسپتالون ڳوليو', hospSearchPlaceholder: 'نالو، شهر، يا علائقو', hospRefreshBtn: 'ڊاريڪٽري تازو ڪريو',
    hospLoadError: 'اسپتال ڊاريڪٽري لوڊ ٿي نه سگهي.', hospEmptyTitle: 'هن ڳولا سان ڪا به سهولت نه مليو.', hospEmptyDesc: 'ڪو ٻيو شهر آزمايو يا مڪمل ڊاريڪٽري استعمال ڪريو.',
    hospLastReported: 'آخري رپورٽ', hospEmergencyDesk: 'ايمرجنسي ڊيسڪ', hospContactFacility: 'سهولت سان رابطو ڪريو', hospBedCapacity: 'بيڊ جي گنجائش', hospNotReported: 'رپورٽ نه ٿيل',
    hospAvailableSuffix: 'دستياب', hospOxygen: 'آڪسيجن', hospCheckBeforeTravel: 'سفر کان اڳ چيڪ ڪريو',
    hospCapacityNotReported: 'گنجائش رپورٽ نه ٿيل', hospCapacityAvailable: 'گنجائش موجود', hospCapacityLimited: 'گنجائش محدود',
    hospGetDirections: 'رستو ڏسو', hospCallDesk: 'ڊيسڪ کي ڪال ڪريو', hospMarkUnavailable: 'غير دستياب نشان ڪريو', hospMarkAvailable: 'دستياب نشان ڪريو', hospSignInUpdate: 'تازه ڪاري لاءِ سائن اِن ڪريو',
    hospDefaultName: 'اسپتال', hospDefaultAddress: 'پتو ڏنل ناهي', hospUpdateError: 'دستيابي تازه ٿي نه سگهي. ٻيهر ڪوشش ڪريو.', hospDefaultCity: 'پاڪستان',
    elderEyebrow: 'LifeLink / وڏن جي سنڀال', elderH1: 'دوا جو هڪ نرم معمول.', elderLead: 'دوا وٺندڙ شخص ۽ سنڀال ڪندڙ خانداني فرد لاءِ وڏا، صاف قدم.',
    elderToday: 'اڄ', elderOfWord: 'مان', elderDosesMarked: 'خوراڪون ورتل نشان ٿيل', elderSignInNotice: 'پنهنجو نجي دوا شيڊول لوڊ ڪرڻ ۽ پيش رفت محفوظ ڪرڻ لاءِ سائن اِن ڪريو.',
    elderLoadError: 'توهان جو دوا شيڊول لوڊ ٿي نه سگهيو.', elderOfflineNotice: 'توهان آف لائن آهيو. هي هن ڊوائيس جو ڪيش ٿيل شيڊول آهي؛ ورتل خوراڪ جي تازه ڪاري لاءِ ڪنيڪشن گهربل هوندو.',
    elderEmptyTitle: 'اڃا ڪا به دوا يادگيري ناهي.', elderEmptyDesc: 'هيٺ ايندڙ دوا شامل ڪريو ته سڄو حلقو منصوبو ڄاڻي سگهي.', elderSetTime: 'وقت مقرر ڪريو',
    elderTakenLabel: 'ورتل', elderMarkTaken: 'ورتل نشان ڪريو', elderMarkTakenDose: 'خوراڪ ورتل نشان ڪريو', elderDosesTodayLabel: 'اڄ جون خوراڪون', elderRemoveBtn: 'هٽايو', elderRemoveConfirmTitle: 'يادگيري هٽايو؟', elderRemoveConfirmBody: 'هيءَ دوا يادگيري ۽ ان جي تاريخ هميشه لاءِ حذف ٿي ويندي.', elderRemoveConfirmBtn: 'ها، هٽايو', elderVoiceSafety: 'آواز تيار حفاظت', elderNeedHelp: 'هاڻي مدد گهرجي؟',
    elderMedNote: 'دوا جو وقت ياد رکو', elderFamilyNotifyNote: 'مدد لاءِ خاندان کي اطلاع ڏيو', elderTakenSmall: 'ورتل ويو', elderPendingSmall: 'باقي',
    elderSosDesc: '"SOS" چئو يا بٽڻ استعمال ڪريو. LifeLink توهان جي خانداني حلقي کي الرٽ موڪلڻ کان اڳ تصديق گهرندو.',
    elderListeningSos: 'SOS ٻڌي رهيو آهي…', elderActivateSos: 'آواز SOS فعال ڪريو', elderBuildPlan: 'منصوبو ٺاهيو', elderAddReminder: 'يادگيري شامل ڪريو',
    elderAddReminderDesc: 'نسخي تي لکيل نالو ۽ سادو وقت استعمال ڪريو.', elderSignInHint: 'يادگيريون محفوظ ڪرڻ ۽ خوراڪون ٽريڪ ڪرڻ لاءِ سائن اِن ڪريو.',
    elderMedName: 'دوا جو نالو', elderDosage: 'خوراڪ', elderDosagePlaceholder: '1 گولي', elderFrequency: 'تڪرار',
    elderFreqDaily: 'روزانو', elderFreqTwice: 'ڏينهن ۾ ٻه دفعا', elderFreqWeekly: 'هفتيوار', elderFreqAsNeeded: 'گهرج موجب', elderTime: 'وقت',
    elderAdding: 'شامل ٿي رهيو آهي…', elderAddReminderBtn: 'يادگيري شامل ڪريو', elderSosConfirmTitle: 'خاندان SOS موڪليو؟',
    elderSosConfirmBody: 'هي توهان جي LifeLink خانداني حلقي کي مطلع ڪندو. جيڪڏهن خطرو يا سخت علامت آهي ته فوري طور تي ايمرجنسي سروسز استعمال ڪريو.',
    elderValidationMsg: 'نالو، خوراڪ، ۽ وقت شامل ڪريو.', elderSignInSaveMsg: 'دوا شيڊول محفوظ ڪرڻ لاءِ سائن اِن ڪريو.', elderSaveError: 'يادگيري محفوظ ٿي نه سگهي. ٻيهر ڪوشش ڪريو.',
    elderSignInTakenMsg: 'ورتل خوراڪ رڪارڊ ڪرڻ لاءِ سائن اِن ڪريو.', elderTakenError: 'هي خوراڪ رڪارڊ ٿي نه سگهي. ٻيهر ڪوشش ڪريو.',
    elderNoSosPhrase: 'ڪو به SOS جملو ٻڌو نه ويو. ٻيهر ڪوشش ڪريو يا تصديقي بٽڻ استعمال ڪريو.',
    familyEyebrow: 'LifeLink / خانداني حلقو', familyH1: 'اهي ماڻهو جيڪي جواب ڏين ٿا.', familyLead: 'چونڊيو ته ڪير الرٽ حاصل ڪري، توهان ڇا شيئر ڪريو ٿا، ۽ ڪڏهن گروپ ڪال سنڀاليو.',
    familyCircleMembers: 'حلقي جا فرد', familyLoadError: 'توهان جو خانداني حلقو لوڊ ٿي نه سگهيو.', familySignInNotice: 'پنهنجو نجي خانداني حلقو لوڊ ڪرڻ ۽ الرٽ موڪلڻ لاءِ سائن اِن ڪريو.',
    familyDefaultMemberName: 'خانداني فرد', familyDefaultRelation: 'قابل اعتماد رشتو',
    familyYourCircle: 'توهان جو حلقو', familyPrivateDefault: 'ڊفالٽ طور نجي', familyStartTrusted: 'ڪنهن اعتبار وارو شخص سان شروع ڪريو',
    familyEmptyTitle: 'اڃا ڪو به خانداني فرد ناهي.', familyEmptyDesc: 'حفاظتي الرٽ حاصل ڪرڻ لاءِ ڪنهن اعتبار وارو شخص کي سڏيو.', familyReadyAlerts: 'الرٽ حاصل ڪرڻ لاءِ تيار',
    familyHandoffBtn: 'ڪال منتقل ڪريو', familyHandingOff: 'منتقل ٿي رهيو آهي…', familyAllowLocation: 'مقام جي اجازت ڏيو',
    familyLocationControls: 'مقام جا ڪنٽرول', familyShareNeeded: 'صرف اهو شيئر ڪريو جيڪو ضروري آهي.',
    familyLocationDesc: 'توهان جو لائيو مقام ان وقت تائين بند آهي جيستائين توهان شيئر ڪرڻ جو انتخاب نه ڪريو. هي سيٽنگ نئين SOS الرٽس تي لاڳو ٿئي ٿي.',
    familyLocationOn: 'مقام شيئرنگ آن آهي', familyLocationOff: 'مقام شيئرنگ آف آهي',
    familyLocationOnDesc: 'توهان جو حلقو الرٽ دوران توهان کي ڳولي سگهندو.', familyLocationOffDesc: 'SOS ۾ توهان جو لائيو مقام شامل نه هوندو.',
    familyRecentAlerts: 'تازا الرٽس', familyNoAlerts: 'هن حلقي ۾ اڃا ڪو به الرٽ ناهي.', familyAlertFallback: 'خانداني الرٽ', familyRecently: 'تازو',
    familyGrowCircle: 'حلقو وڌايو', familyInviteTitle: 'ڪنهن اعتبار وارو مائٽ کي سڏيو.', familyInviteDesc: 'جڏهن به توهان خانداني SOS موڪليو ته انهن کي ايمرجنسي الرٽ اي ميل ملندو.',
    familySignInActions: 'سڏڻ، ڪال ڪرڻ، يا خانداني الرٽ موڪلڻ لاءِ سائن اِن ڪريو.', familyNameLabel: 'نالو', familyRelation: 'رشتو',
    familyRelParent: 'والدين', familyRelSibling: 'ڀاءُ يا ڀيڻ', familyRelSpouse: 'زال يا مڙس', familyRelFriend: 'دوست', familyRelCaregiver: 'سنڀال ڪندڙ',
    familyEmailLabel: 'اي ميل', familyEmailPlaceholder: 'name@example.com', familySendingInvite: 'موڪليو پيو وڃي…', familySendInviteBtn: 'دعوت موڪليو',
    familySosConfirmTitle: 'پنهنجي حلقي کي الرٽ موڪليو؟', familySosWithLocation: 'توهان جي SOS ۾ توهان جو لائيو مقام شامل هوندو.',
    familySosWithoutLocation: 'توهان جي SOS ۾ توهان جو لائيو مقام شامل نه هوندو.', familyRespondNote: 'توهان جو خاندان LifeLink ذريعي جواب ڏئي سگهي ٿو.',
    familySignInInvite: 'خانداني فرد کي سڏڻ لاءِ سائن اِن ڪريو.', familyInviteSent: 'دعوت اي ميل موڪلي وئي.', familyInviteError: 'دعوت موڪلي نه سگهي. ٻيهر ڪوشش ڪريو.',
    familySignInLocation: 'مقام جي اجازتون تازه ڪرڻ لاءِ سائن اِن ڪريو.', familyLocationError: 'مقام جي اجازت تازه ٿي نه سگهي.',
    familySignInHandoff: 'گروپ ڪال منتقل ڪرڻ کان اڳ سائن اِن ڪريو.', familyHandoffSentPrefix: 'گروپ ڪال منتقلي موڪلي وئي', familyHandoffError: 'گروپ ڪال منتقلي ٿي نه سگهي.',
    familyLocationDenied: 'مقام تائين رسائي رد ٿي وئي، تنهنڪري SOS مقام کان سواءِ موڪليو ويو.',
    offEyebrow: 'LifeLink / ڊوائيس تياري', offH1: 'جڏهن سگنل خاموش ٿي وڃي.', offLead: 'ضروري شيون نظر ۾ رکو، ڄاڻو ته ڇا ڪيش ٿيل آهي، ۽ حساس تبديلي کان اڳ ٻيهر رابطو ڪريو.',
    offOnline: 'توهان آن لائن آهيو', offOffline: 'توهان آف لائن آهيو', offOnlineDesc: 'لائيو اقدام موجود آهن.', offOfflineDesc: 'صرف پڙهڻ لائق ڪيش ٿيل سنڀال موجود آهي.',
    offDonorCache: 'رت ڏيندڙ ڪيش', offDonorSingular: 'رت ڏيندڙ', offDonorPlural: 'رت ڏيندڙ', offDonorCacheDesc: 'هن ڊوائيس تي محفوظ تازا رت ڏيندڙ ڪارڊ.', offViewDonors: 'رت ڏيندڙ ڏسو',
    offMedicineCache: 'دوا ڪيش', offReminderSingular: 'يادگيري', offReminderPlural: 'يادگيريون', offMedicineCacheDesc: 'ڪيش ٿيل دوا شيڊول، ورتل حالت سميت.', offOpenSchedule: 'شيڊول کوليو',
    offBeforeTravel: 'سفر کان اڳ', offPlanH2: 'هڪ ننڍڙو منصوبو هڪ ڏکيو گهڙي روڪي ٿو.',
    offStep1Title: 'تازو شيڊول کوليو', offStep1Desc: 'دوا ڪيش مان خوراڪ جا وقت تصديق ڪريو.',
    offStep2Title: 'اسپتال جو رستو محفوظ ڪريو', offStep2Desc: 'رستن لاءِ ڪنيڪشن گهربل آهي، تنهنڪري نڪرڻ کان اڳ کوليو.',
    offStep3Title: 'حساس اقدامن لاءِ ٻيهر رابطو ڪريو', offStep3Desc: 'SOS، سڏ، دستيابي، ۽ ورتل خوراڪ جون تازه ڪاريون صرف محفوظ سرور ذريعي موڪليون وڃن ٿيون.',
    offPrivacyTitle: 'هن ڊوائيس تي رازداري', offPrivacyH2: 'ڪيش ٿيل ڊيٽا مقامي رهي ٿي.',
    offPrivacyDesc: 'LifeLink رت ڏيندڙ ڪارڊ ۽ دوا يادگيريون هن برائوزر ۾ محفوظ ڪري ٿو ته جيئن سگنل کان سواءِ به سنڀال منصوبو ڪارآمد رهي. ڪيش هٽائڻ لاءِ هي برائوزر صاف ڪريو.',
    offClearCache: 'مقامي ڪيش صاف ڪريو', offClearedMsg: 'مقامي رت ڏيندڙ ۽ دوا ڪيش صاف ٿي ويو.',
    inboxEyebrow: 'LifeLink / جواب انباڪس', inboxH1: 'الرٽس، ميچ، ۽ پيغام.',
    inboxLead: 'رت ڏيندڙ هتي درخواستون ڏسندا آهن. درخواست ڏيندڙ هتي منظور ٿيل ميچ ۽ نيون نجي چيٽ پيغام ڏسندا آهن.',
    inboxOpenChats: 'نجي چيٽون کوليو', inboxDonorAlerts: 'رت ڏيندڙ الرٽس', inboxRequestsMatch: 'اهي درخواستون جيڪي توهان سان ملن ٿيون', inboxUnitsSuffix: 'يونٽ',
    inboxAccept: 'قبول ڪريو ۽ ڳالهايو', inboxDecline: 'دستياب ناهي', inboxNoAlerts: 'هن وقت ڪو به رت ڏيندڙ الرٽ ناهي. جڏهن موزون درخواست ايندي ته LifeLink توهان کي مطلع ڪندو.',
    inboxAppNotifs: 'ايپ اندر اطلاعون', inboxKeepClose: 'اهم گهڙيون ويجهو رکو.', inboxMarkRead: 'پڙهيل نشان ڪريو', inboxNoNotifs: 'اڃا ڪا به اطلاع ناهي.',
    inboxSignInH1: 'الرٽس ڏسڻ لاءِ سائن اِن ڪريو.', inboxSignInDesc: 'منظور ٿيل ميچ، رت ڏيندڙ درخواستون، ۽ نيون چيٽ پيغام هتي ظاهر ٿينديون.',
    inboxLoadError: 'اطلاعون هن وقت موجود ناهن.', inboxRespondError: 'هي جواب محفوظ ٿي نه سگهيو.',
    roomsEyebrow: 'LifeLink / نجي سنڀال ڪمرا', roomsH1: 'آرام سان همٿ ملايو.', roomsLead: 'صرف منظور ٿيل رت ڏيندڙ-درخواست ڏيندڙ ميچ نجي چيٽ ڪمرن ۾ داخل ٿي سگهن ٿا.',
    roomsBackAlerts: 'الرٽس ڏانهن واپس', roomsPrivateMatch: 'نجي ميچ', roomsOpenChat: 'چيٽ کوليو',
    roomsEmpty: 'اڃا ڪو به نجي ميچ ڪمرو ناهي. رت ڏيندڙ الرٽ قبول ڪريو يا انتظار ڪريو ته درخواست ڏيندڙ توهان جو جواب قبول ڪري.',
    roomsAccessEyebrow: 'LifeLink / نجي چيٽ', roomsSignInH1: 'چيٽون کولڻ لاءِ سائن اِن ڪريو.',
    roomChatBackLink: 'نجي سنڀال ڪمرا', roomChatDefaultTitle: 'نجي ميچ چيٽ', roomChatAlertsBtn: 'الرٽس', roomChatYou: 'توهان',
    roomChatEmpty: 'اڃا تائين ڪو به پيغام ناهي. اسپتال جي تفصيلن جي تصديق ڪريو ۽ محفوظ طريقي سان همٿ ملايو.', roomChatPlaceholder: 'واضح، عزت وارو پيغام لکو…',
    roomChatSend: 'موڪليو', roomChatSignInH1: 'هن ڪمري کي کولڻ لاءِ سائن اِن ڪريو.', roomChatSendError: 'پيغام موڪلي نه سگهيو.',
  },
  bal: {
    find: 'خون بگرد', request: 'خون ءِ درخواست', assistant: 'صحت AI', signIn: 'سائن اِن / لاگ اِن',
    eyebrow: 'پاکستان / مدد ءِ شبکه', hero: 'نیک مردم، درست وقت.', description: 'LifeLink ہنگامی حالت ءَ خاندانان ءَ مناسب خون ءِ عطیہ داتک مردم ءَ پئیوند کنت.',
    browse: 'دسترس ءِ عطیہ داتک مردم', start: 'درخواست شروع کن', donors: 'دسترس ءِ عطیہ داتک مردم', requests: 'فعال درخواستان',
    viewAll: 'ہمہ ببین', privacy: 'رابطہ ءِ تفصیل محفوظ میچ تا پوشیدہ انت.',
    askTitle: 'احتیاط ءَ بپرس، روشن بفہم.', askDescription: 'خویش ءِ صحت ءِ مشکل ءَ خویش ءِ زبان ءَ بنویس. دستیار فقط عمومی معلومات دنت.',
    send: 'دستیار ءَ بپرس', placeholder: 'مثال: کیلا خوردگ ءَ پدا شکم ءَ درد و گیس انت…', doctor: 'ہمیشہ قابل ڈاکٹر ءَ مشورہ کن.',
    loading: 'لائیو ڈیٹا لوڈ بیت…', unavailable: 'لائیو ڈیٹا دستیاب نہ انت.', noDonors: 'اگاں مناسب عطیہ داتک مردم نہ انت.', noRequests: 'اگاں فعال درخواست نہ انت.',
    navDonors: 'عطیہ داتک', navHospitals: 'شفاخانے', navElderCare: 'پیر نگہداشت', navFamily: 'خانواده', navMessages: 'پیام ہا', navAdmin: 'ایڈمن',
    onlineStatus: 'آنلاین', offlineStatus: 'آف لائن',
    notifications: 'اطلاعات', markAllRead: 'ہمہ خواندہ نشان کن', allCaughtUp: 'ہمہ خواندی ✓', viewAllAlerts: 'ہمہ اطلاعات ببین →',
    footerBrand: 'LifeLink خون ہنگامی', footerTag: 'پاکستان ءِ لئی پرائیوسی اول کوآرڈینیشن', offlinePlan: 'آف لائن نگہداشت منصوبه',
    heroPill: 'پاکستان رسپانس شبکه — زنده', heroH1a: 'یک جان نجات دے.', heroH1b: 'ہم اکنون.',
    heroLead: 'LifeLink چند دقیقه ءَ خانواده ءَ مناسب خون ءِ عطیہ داتکاں نال جوڑ کنت — ہر قدم ءَ پرائیوسی و عزت ءَ نال.',
    browseDonors: 'عطیہ داتک ببین', trustedBy: 'اعتماد کنت', donorsCount: 'عطیہ داتک', citiesCount: 'شہر', responseCount: 'جواب', privateCount: 'خصوصی',
    networkLive: 'زنده — پاکستان', networkUptime: 'شبکه 24/7 آنلاین',
    f1Title: 'بعدین امن قدم بگرد', f1Body: 'وینه گروپ، دسترسی، اہلیت، و مقام یک جاگه روشن انت.',
    f2Title: 'کل خانواده نگہداشت', f2Body: 'دباؤ زیاد بیت ءَ دوا، خانواده اطلاعات، شفاخانے، و تماس نزدیک گڈ کن.',
    f3Title: 'ڈیزائن ءَ پرائیوسی',
    card1Label: '01 / شفاخانے', card1Title: 'بدان کجا نگہداشت آماده انت.', card1Body: 'ہنگامی ظرفیت مقایسہ کن، درست ڈیسک تماس کن، و راه باز کن.', card1Link: 'لیست باز کن →',
    card2Label: '02 / پیر نگہداشت', card2Title: 'ہر دوز آسان کن.', card2Body: 'ساده یادآوری، دوز ٹریکنگ، و آواز مددگار SOS.', card2Link: 'دوا منصوبه باز کن →',
    card3Label: '03 / خانوادگی حلقه', card3Title: 'خویشان نزدیک نگہ دار.', card3Body: 'درست مقام نشانه وارگ، ہوشیاری وارگ، گروپی تماس لیواگ.', card3Link: 'خانوادگی حلقه باز کن →',
    offlineReady: 'آف لائن آماده', offlineTitle: 'نگہداشت ضعیف سیگنال ءَ وانگ نئیت.', offlineBody: 'عطیہ داتک و دوا ءِ ڈیٹا اے ڈیوائس ءَ دستیاب ماندی.', viewOffline: 'آف لائن پینل ببین',
    careNetwork: 'نگہداشت ءِ شبکه', siShowEyebrow: 'پاکستان / نگہداشت ءِ شبکه', siShowH1: 'خوب نگہداشت درست رابطه ءَ شروع بیت.',
    siShowP: 'خون بگردگ، خانواده ءِ مدد، و ہر اہم لحظه ءَ بعدین امن قدم ءِ پرسکون راه.',
    siFeat1Title: 'عطیہ داتک بگرد', siFeat1Sub: 'تصدیق بیتکی، مناسب میچ', siFeat2Title: 'باہم نگہداشت', siFeat2Sub: 'دوا، شفاخانے، خانواده',
    siPrivate: 'ڈیزائن ءَ خصوصی', siAvailable: 'چه نیاز بیت دستیاب',
    siPanelEyebrow: 'خوش آمدی', siBack: 'خانه ءَ واگردان', siH2: 'LifeLink ءَ سائن اِن کن.', siP: 'خویش ءِ خون و نگہداشت ڈیش بورڈ ءَ شو.',
    siTrust: 'توئی اکاؤنٹ توئی نگہداشت حلقه یک امن جاگه نگہ کنت.',
    suShowEyebrow: 'رسپانس شبکه یکجا بو', suShowH1: 'توئی سبب کوئی وقت پر مدد بدست آری.',
    suShowP: 'خون ءِ عطیہ دئیگ، مدد طلبیدگ، و خویشان نزدیک نگہ داشتگ ءِ لئی یک امن پروفائل جور کن.',
    suFeat1Title: 'اعتماد ءَ عطیہ بدے', suFeat1Sub: 'اہلیت روشن ماندی', suFeat2Title: 'نگہداشت نزدیک نگہ دار', suFeat2Sub: 'خانواده و دوا ءِ مدد',
    suPrivate: 'ڈیزائن ءَ خصوصی', suFor: 'پاکستان ءِ لئی جور بیتکی',
    suPanelEyebrow: 'نوی ایستی؟', suBack: 'خانه ءَ واگردان', suH2: 'خویش ءِ LifeLink اکاؤنٹ جور کن.', suP: 'خویش ءِ حلقه لئی یک امن، پرسکون نگہداشت شبکه یکجا بو.',
    suTrust: 'توئی پروفائل امن و توئی کنترول ءَ ماندیت.',
    dbEyebrow: 'LifeLink / ڈیش بورڈ', welcomeBack: 'خوش آمدی،', dbSub: 'توئی خون ءِ عطیہ داتک ءِ شبکه — پاکستان بر زنده.',
    reqBloodBtn: 'خون ءِ درخواست', browseDonorsBtn: 'عطیہ داتک ببین', messagesBtn: 'پیام ہا',
    bloodGroupLabel: 'خون ءِ گروپ', requestsRespondedLabel: 'جواب دئتکی درخواستان', livesImpactedLabel: 'اثردار زندگانی', cityLabel: 'شہر',
    donorStatusTitle: 'عطیہ داتک ءِ حیثیت', notRegistered: 'تاہنوک عطیہ داتک رجسٹرڈ نہ انتی.', registerNow: 'ہم اکنون رجسٹر کن',
    availableEmergency: 'ہنگامی لئی دستیاب', onStandby: 'اسٹینڈ بائی ءَ', manageProfile: 'پروفائل منظم کن →',
    activeMatchesTitle: 'فعال میچ', noActiveMatches: 'اگاں فعال میچ روم نہ انت.', createRequest: 'درخواست جور کن', matchRoomLabel: 'میچ روم',
    recentAlertsTitle: 'اخیر اطلاعات', seeAll: 'ہمہ ببین →', allCaughtUpAlerts: 'توئی ہمہ اطلاعات خوانداگ انت.',
    hospitalsLabel: 'شفاخانے', hospitalsDesc: 'خویش نزدیک ہنگامی نگہداشت بگرد',
    elderCareLabel: 'پیر نگہداشت', elderCareDesc: 'دوا یادآوری و SOS',
    familyCircleLabel: 'خانوادگی حلقه', familyCircleDesc: 'خویشان نزدیک نگہ دار',
    healthAILabel: 'صحت AI', healthAIDesc: 'اہلیت و علامت بابت بپرس',
    signInDash: 'ڈیش بورڈ دیدگ لئی سائن اِن کن.', signInDashBody: 'توئی عطیہ داتک حیثیت، میچ، و اطلاعات اِتا نمایان انت.',
    donateTitle: 'اعتماد ءَ عطیہ بدے.', donateSubtitle: 'خویش اسکرین کن، خویش عطیہ داتک تفصیل شیئر کن، و انتخاب کن کیسوک جواب دئی کنی.',
    stepScreen: 'اسکرین', stepProfile: 'پروفائل', stepReady: 'آماده',
    step1Title: 'قدم ۱ / زودین اہلیت چیک', step1Desc: 'اے فقط رہنمائی انت؛ روزءِ بیتکی بلڈ بینک کارمند آخری پریکڑه کنت.',
    ageLabel: 'عمر', lastDonationLabel: 'آخرین عطیہ تاریخ', healthyCheck: 'امروز حالم خوب انت و فعال ناروی نئیت',
    checkingElig: 'اہلیت چیک بیت…', continueSafely: 'امن ءَ ادامه بدے',
    step2Title: 'قدم ۲ / عطیہ داتک پروفائل', step2Desc: 'رابطه تفصیل قبولاگ میچ روم تا امن ماندیت.',
    fullNameLabel: 'تمام ناما', provinceLabel: 'استان', areaLabel: 'منطقه', phoneLabel: 'فون', prefContactLabel: 'دلخواہ رابطه',
    availCheck: 'من بتوانم ہنگامی درخواستان جواب بدم',
    creatingProfile: 'پروفائل جور بیت…', createDonorProfile: 'عطیہ داتک پروفائل جور کن',
    readyToHelp: 'توئی مدد لئی آماده انتی.', openMyProfile: 'منی پروفائل باز کن', viewAlertsBtn: 'اطلاعات ببین',
    beforeDonate: 'عطیہ دئیگ پیشتر', donateTip1: 'آب بنوش و آرام کن.', donateTip2: 'شناختی سند بیار.',
    donateTip3: 'روزءِ بیتکی کارمند اہلیت تصدیق کنت.', donateTip4: 'عمومی چیٹ حساس تفصیل مدہ.',
    signInToRegister: 'رجسٹر کنگ پیشتر سائن اِن کن.', signInToRegisterDesc: 'ہر عطیہ داتک پروفائل یک امن اکاؤنٹ بستکی انت.',
    requestTitle: 'درست مدد درخواست کن.', requestDesc: 'تفصیل شیئر کن — ما توئی شہر مناسب، دستیاب عطیہ داتک زودین بگردیں.',
    privateMatching: 'خصوصی میچنگ', stepDetails: 'تفصیل', stepMatch: 'میچ', stepChat: 'چیٹ',
    patientDetails: 'ناروینکی تفصیل', patientDetailsDesc: 'فقط آن معلومات شیئر کن کہ عطیہ داتک عمل لئی لازم انت.',
    patientNameLabel: 'ناروینکی ناما', unitsNeeded: 'لازمی یونٹ', emergencyLevelLabel: 'ہنگامی سطح',
    hospitalNameLabel: 'شفاخانے ناما', areaOrSector: 'منطقه / سیکٹر', requiredByLabel: 'تا ڈاروک لازم انت', dateTimeHint: 'آیندی تاریخ و وقت انتخاب کن.',
    attendantName: 'ہمراه ناما', attendantPhone: 'ہمراه فون', additionalNotes: 'اضافی نوٹس', optionalLabel: '(اختیاری)',
    findDonors: 'مناسب عطیہ داتک بگرد →', searchingDonors: 'مناسب عطیہ داتک گردآگ انت…',
    whatHappensNext: 'بعدءَ چه بیت؟', nextStep1: 'LifeLink توئی شہر مناسب، دستیاب عطیہ داتک بگندیت.', nextStep2: 'توئی یک عطیہ داتک انتخاب کنی و یک خصوصی پیام باز کنی.', nextStep3: 'عطیہ داتک زودین ای میل اطلاع رسیت.', nextStep4: 'امن هماهنگی کن — خون دئیگ پیشتر شفاخانے بلڈ بینک تصدیق کن.',
    criticalRequest: '⚠ بحرانی درخواست', criticalDesc: 'جان خطر واداشتکی ہنگامی حالت ءَ شہر بلڈ بینک و شفاخانے ہنگامی ڈیسک مستقیماً وانگ کن.',
    editDetails: 'تفصیل دیگر کن', availableLabel: 'دستیاب', standbyLabel: 'اسٹینڈ بائی',
    signInReq: 'خون درخواست لئی سائن اِن کن.', signInReqDesc: 'توئی درخواست و عطیہ داتک چیٹ یک امن اکاؤنٹ بستکی زرویت.',
    donorsPageDesc: 'خون گروپ و شہر موجب مناسب عطیہ داتکاں کارت ببین.', liveDirectory: 'زنده لیست', deviceCache: 'ڈیوائس کیش',
    cancelBtn: 'لغو', messageToLabel: 'پیام وارگ', subjectLabel: 'موضوع', messageLabel: 'پیام', sendingBtn: 'وارگ بیت…', sendMessageBtn: 'پیام وارگ',
    requestsPageDesc: 'فعال درخواستان شفاخانے و عاجلیت سیاق نمایان انت.', tryAgain: 'دوباره تلاش کن',
    requestsEyebrow: 'LifeLink / عاجل نیاز', noRequestsDesc: 'عاجل درخواستان اینجا نمایان بنت وقتی که یک خانواده ثبت بکنت.',
    unitSingle: 'واحد لازم', unitPlural: 'واحد لازم', requiredByPrefix: 'لازم', openBtn: 'باز کن',
    donorDetailsLabel: 'عطیہ داتک ءِ تفصیل',
    saveChanges: 'تغییرات ذخیره کن',
    prNeedBlood: 'خون لازم انت؟', prRequestBlood: 'خون ءِ درخواست', prRequestBloodDesc: 'شفاخانے و عاجلیت شیئر بکن — مناسب عطیہ داتک ءَ خبر بیت.',
    prInboxLabel: 'جواب انباکس', prAlertsMessages: 'الرٹس و پیام ہا', prAlertsDesc: 'عطیہ داتک درخواستان، میچ، و نجی چیٹ.',
    prFindDonor: 'عطیہ داتک بلاب', prBrowseDesc: 'نزدیکی تایید بوتگ خون ءِ عطیہ داتکاں گروپ و مقام ءَ بلاب.',
    prNoProfile: 'ہنوز عطیہ داتک پروفایل نیست', prNoProfileDesc: 'ہنگامی جستجو ءَ نمایان بوئن لئی عطیہ داتک وش ثبت بکن.',
    prRegisterDonor: 'عطیہ داتک وش ثبت بکن', prSignInH1: 'پروفایل ءِ دیدن لئی سائن اِن بکن.', prSignInDesc: 'توئی عطیہ داتک تفصیل، الرٹس، و نجی چیٹ سائن اِن بعد اینجا نمایان بنت.',
    donorsEyebrow: 'LifeLink / کشف', yearsLabel: 'سال', msgBtn: 'پیام',
    composerToLabel: 'پیام وارگ', composerSubjectPlaceholder: 'خون ءِ همکاری درخواست…',
    composerMsgPlaceholder: 'خودءِ معرفی بکن و بنویس چہ چی لوڑ ایت۔ عطیہ داتک ءَ ای میل خبر بیت۔',
    liveDataUnavailable: 'زنده عطیہ داتک داده دستیاب نیست۔', staleNotice: 'شبکه نادستیاب وڑا توئی کیش بوتگ عطیہ داتکاں نمایان انت۔',
    noMatchingDonors: 'ہم اکنون هیچ مناسب عطیہ داتک ثبت نیست۔', tryAnotherCity: 'دیگر شهر تلاش کن یا چه شبکه تازه بیت دوباره چک کن۔',
    savingLabel: 'ذخیره بیت…', listeningLabel: 'گوش بیت', readyLabel: 'تیار', confirmTitle: 'مہربانی کن تایید کن', confirmSosBtn: 'SOS ءِ تایید کن',
    familySendSos: 'خانواده ءِ SOS وارگ', familySignInSosMsg: 'خانواده ءِ SOS کارگ ءَ پہ سائن اِن بکن.', familySignInSendSos: 'خانواده ءِ SOS وارگ ءَ پہ سائن اِن بکن.',
    familySosSent: 'SOS توئی خانواده ءَ وارگ بوت.', familySosError: 'SOS وارگ نہ بوت. اگہ خطر عاجل انت تو محلی ہنگامی خدمتانی ءَ زنگ بکن.', inboxSignInBtn: 'سائن اِن',
    msgEyebrow: 'LifeLink / پیام ہا', msgConversationsTitle: 'گپ ہا.', msgConversationsDesc: 'عطیہ داتکانی ءِ ہمرا توئی ٹکٹ بنیادی پیام ہا. ہر گپ نجی و ثبت بوتگ انت.',
    msgEmptyTitle: 'ہنوز هیچ گپ نیست.', msgEmptyDesc: 'دستیاب عطیہ داتکانی ءَ برو و ہر کارت ءَ پیام دبان.', msgWithPrefix: 'ہمرا',
    msgLoadError: 'گپ بار نہ بوت.', msgBackToMessages: '← پیام ہا', msgThreadEmpty: 'ہنوز هیچ پیام نیست. زیر ءَ گپ شروع کن.',
    msgReplyPlaceholder: 'خودءِ جواب لکو… عطیہ داتک ءَ ای میل خبر بیت.', msgSending: 'وارگ بیت…', msgSendReply: 'جواب وارگ', msgReplyError: 'جواب وارگ نہ بوت.',
    aiNewChat: 'نوکین چیٹ', aiConversationsLabel: 'گپ ہا', aiNoConversations: 'ہنوز هیچ گپ نیست', aiDeleteTitle: 'پاک کن',
    aiEmergencyTitle: '🚨 ہنگامی؟', aiEmergencyBody: 'ساہ کشگ ءِ مشکل، سینگ ءِ درد، سخت خون بگ — 1122 ءَ زنگ بکن یا نزیک شفاخانے ءَ برو.',
    aiPrivacyNote: '🔒 ایی چیٹ ءَ نام، شناختی کارت، فون یا آدرس شریک مہ کن.', aiMenuAria: 'مینو',
    aiTopbarName: 'LifeLink صحت مددگار', aiTopbarSub: 'تنہا عمومی رہنمایی · تشخیص نیست',
    aiWelcomeBody: 'خودءِ علامت ءَ بگوش — بلوچی، انگریزی، یا ہر زبان ءَ.\nمن تنہا امن عمومی رہنمایی ءَ دیان. ایی تشخیص نیست.',
    aiChip1: '🌡️ تب و سرء درد', aiChip2: '💪 دست ءِ درد', aiChip3: '🩸 خون ءِ عطیہ', aiChip4: '❤️ سینگ ءِ درد', aiChip5: '👶 وچگ ءَ تب', aiChip6: '💉 شکر کنترول',
    aiChip1Prompt: 'من تب ءُ سرء درد اِنت، چہ کنان؟', aiChip2Prompt: 'من ءِ چپ دست ءَ درد اِنت، آیا ای جدی اِنت؟', aiChip3Prompt: 'خون ءِ عطیہ داتگ ءِ واستہ چہ شرط ہست؟', aiChip4Prompt: 'من ءِ سینگ ءَ درد اِنت، چہ کنان؟', aiChip5Prompt: 'من ءِ وچگ ءَ تب اِنت، منزل ءَ چہ کنان؟', aiChip6Prompt: 'شکر (ذیابیطس) ءِ کنترول ءِ واستہ رہنمایی بدئیت',
    aiInputPlaceholder: 'خودءِ علامت یا صحت ءِ سوال لکو… (بلوچی / انگریزی)', aiSendTitle: 'وارگ (Enter)',
    aiDisclaimer: 'LifeLink صحت AI · تنہا عمومی معلومات · ہمیشہ لایق دکتر ءَ مشوره کن · ہنگامی: 1122',
    aiErrorMessage: 'مددگار ہم اکنون دستیاب نیست. اگہ علامت سخت ہن تو زوت ءَ دکتر یا ہنگامی مراقبت ءَ زنگ بکن.',
    hospEyebrow: 'LifeLink / مراقبت لیست', hospH1: 'شفاخانہ ہا، بے اندازہ ءَ.', hospLead: 'سفر ءَ پہش ہنگامی میز، خون بانک ظرفیت، و آخری راپورت ببین.',
    hospLiveNote: 'تازگی زندہ چک بوتگ', hospCacheNote: 'تنہا بوانگ ءِ کیش', hospSearchLabel: 'شفاخانہ ہا بلاب', hospSearchPlaceholder: 'نام، شہر، یا سیمت', hospRefreshBtn: 'لیست تازہ کن',
    hospLoadError: 'شفاخانہ ءِ لیست بار نہ بوت.', hospEmptyTitle: 'ایی جستجو ہمرا هیچ سہولت میل نہ کنت.', hospEmptyDesc: 'دیگر شہر تلاش کن یا مکمل لیست کار بگر.',
    hospLastReported: 'آخری راپورت', hospEmergencyDesk: 'ہنگامی میز', hospContactFacility: 'سہولت ہمرا رابطہ کن', hospBedCapacity: 'تخت ظرفیت', hospNotReported: 'راپورت نہ بوتگ',
    hospAvailableSuffix: 'دستیاب', hospOxygen: 'اکسیجن', hospCheckBeforeTravel: 'سفر ءَ پہش چک کن',
    hospCapacityNotReported: 'ظرفیت راپورت نہ بوتگ', hospCapacityAvailable: 'ظرفیت دستیاب', hospCapacityLimited: 'ظرفیت محدود',
    hospGetDirections: 'راہ ببین', hospCallDesk: 'میز ءَ زنگ بکن', hospMarkUnavailable: 'نادستیاب نشان کن', hospMarkAvailable: 'دستیاب نشان کن', hospSignInUpdate: 'تازہ کاری ءِ واستہ سائن اِن بکن',
    hospDefaultName: 'شفاخانہ', hospDefaultAddress: 'آدرس دیگ نہ بوتگ', hospUpdateError: 'دستیابی تازہ نہ بوت. دوباره تلاش کن.', hospDefaultCity: 'پاکستان',
    elderEyebrow: 'LifeLink / سالمند مراقبت', elderH1: 'دارو ءِ یک نرم معمول.', elderLead: 'دارو کارگ کس و مراقبت کننک خانواده عضو ءِ واستہ گپ، صاف قدم.',
    elderToday: 'اسکی', elderOfWord: 'ءَ', elderDosesMarked: 'مقدار گیپتگ نشان بوتگ', elderSignInNotice: 'خودءِ نجی دارو شیدول بار کنگ و پیشرفت ذخیره کنگ ءِ واستہ سائن اِن بکن.',
    elderLoadError: 'توئی دارو شیدول بار نہ بوت.', elderOfflineNotice: 'تو آفلاین ئے. ایی ای ڈیوائس ءِ کیش بوتگ شیدول انت؛ گیپتگ ءِ تازہ کاری ءِ واستہ کنکشن لوڑیت.',
    elderEmptyTitle: 'ہنوز هیچ دارو یادداشت نیست.', elderEmptyDesc: 'زیر ءَ راتلونکی دارو اضافہ کن تاں تمام حلقہ منصوبہ بدانت.', elderSetTime: 'وقت مقرر کن',
    elderTakenLabel: 'گیپتگ', elderMarkTaken: 'گیپتگ نشان کن', elderMarkTakenDose: 'خوراک گیپتگ نشان کن', elderDosesTodayLabel: 'اڑوکی خوراکان', elderRemoveBtn: 'حذف کن', elderRemoveConfirmTitle: 'یادداشت حذف کنی؟', elderRemoveConfirmBody: 'ایں دارو یادداشت و تاریخ ءِ ہمیش لئی حذف بوت.', elderRemoveConfirmBtn: 'ہاں، حذف کن', elderVoiceSafety: 'آواز آماده امنیت', elderNeedHelp: 'ہم اکنون مدد لوڑیت؟',
    elderMedNote: 'دارو ءِ وقت یاد بدار', elderFamilyNotifyNote: 'مدد ءِ واستہ خانواده ءَ خبر بدے', elderTakenSmall: 'گیپتگ', elderPendingSmall: 'باقی',
    elderSosDesc: '"SOS" بگوش یا بٹن کار بگر. LifeLink توئی خانواده حلقے ءَ الرٹ وارگ ءِ پہش تایید غوایت.',
    elderListeningSos: 'SOS ءِ واستہ گوش بیت…', elderActivateSos: 'آوازی SOS فعال کن', elderBuildPlan: 'منصوبہ جوڑ کن', elderAddReminder: 'یادداشت اضافہ کن',
    elderAddReminderDesc: 'نسخہ ءَ لیکتگ نام و ساده وقت کار بگر.', elderSignInHint: 'یادداشتانی ذخیره کنگ و مقدار ءِ تعقیب ءِ واستہ سائن اِن بکن.',
    elderMedName: 'دارو ءِ نام', elderDosage: 'مقدار', elderDosagePlaceholder: '1 گولی', elderFrequency: 'تکرار',
    elderFreqDaily: 'روزانہ', elderFreqTwice: 'روچ ءَ دو بار', elderFreqWeekly: 'ہفتہ وار', elderFreqAsNeeded: 'لوڑ موجب', elderTime: 'وقت',
    elderAdding: 'اضافہ بیت…', elderAddReminderBtn: 'یادداشت اضافہ کن', elderSosConfirmTitle: 'خانواده ءِ SOS وارگ؟',
    elderSosConfirmBody: 'ایی توئی LifeLink خانواده حلقے ءَ خبر دیت. اگہ خطر یا سخت علامت انت تو زوت ءَ ہنگامی خدمت کار بگر.',
    elderValidationMsg: 'نام، مقدار، و وقت اضافہ کن.', elderSignInSaveMsg: 'دارو شیدول ذخیره کنگ ءِ واستہ سائن اِن بکن.', elderSaveError: 'یادداشت ذخیره نہ بوت. دوباره تلاش کن.',
    elderSignInTakenMsg: 'گیپتگ مقدار ثبت کنگ ءِ واستہ سائن اِن بکن.', elderTakenError: 'ایی مقدار ثبت نہ بوت. دوباره تلاش کن.',
    elderNoSosPhrase: 'هیچ SOS جملہ گوش نہ بوت. دوباره تلاش کن یا تایید بٹن کار بگر.',
    familyEyebrow: 'LifeLink / خانواده حلقہ', familyH1: 'انت مردم کہ جواب دنت.', familyLead: 'گزین کن کہ کے الرٹ گریت، تو چہ شریک کنئے، و کے گروہی زنگ سنبھالیت.',
    familyCircleMembers: 'حلقے ءِ عضو', familyLoadError: 'توئی خانواده حلقہ بار نہ بوت.', familySignInNotice: 'خودءِ نجی خانواده حلقہ بار کنگ و الرٹ وارگ ءِ واستہ سائن اِن بکن.',
    familyDefaultMemberName: 'خانواده ءِ عضو', familyDefaultRelation: 'باورمند رشتہ',
    familyYourCircle: 'توئی حلقہ', familyPrivateDefault: 'پہ ڈیفالٹ نجی', familyStartTrusted: 'یک باورمند کس ءَ شروع کن',
    familyEmptyTitle: 'ہنوز هیچ خانواده عضو نیست.', familyEmptyDesc: 'حفاظتی الرٹ گیپگ ءِ واستہ یک باورمند کس ءَ بلاب.', familyReadyAlerts: 'الرٹ گیپگ ءِ واستہ تیار',
    familyHandoffBtn: 'زنگ انتقال', familyHandingOff: 'انتقال بیت…', familyAllowLocation: 'مقام ءَ اجازت دی',
    familyLocationControls: 'مقام ءِ کنترول', familyShareNeeded: 'تنہا انت شریک کن کہ لازم انت.',
    familyLocationDesc: 'توئی زندہ مقام تا وہدے بند انت کہ تو شریک کنگ ءَ گزین کنئے. ایی تنظیم نوکین SOS الرٹانی ءَ لاگو بیت.',
    familyLocationOn: 'مقام شریک کنگ فعال انت', familyLocationOff: 'مقام شریک کنگ غیرفعال انت',
    familyLocationOnDesc: 'توئی حلقہ الرٹ ءِ وہد ءَ توءَ لبیت.', familyLocationOffDesc: 'SOS ءَ توئی زندہ مقام شامل نہ بیت.',
    familyRecentAlerts: 'تازہ الرٹ', familyNoAlerts: 'ایی حلقے ءَ ہنوز هیچ الرٹ نیست.', familyAlertFallback: 'خانواده الرٹ', familyRecently: 'تازگی ءَ',
    familyGrowCircle: 'حلقہ گپتر کن', familyInviteTitle: 'یک باورمند خویش ءَ بلاب.', familyInviteDesc: 'ہر وہد کہ تو خانواده SOS وارے، اوانی ءَ ہنگامی الرٹ ای میل رسیت.',
    familySignInActions: 'بلاگ، زنگ کنگ، یا خانواده الرٹ وارگ ءِ واستہ سائن اِن بکن.', familyNameLabel: 'نام', familyRelation: 'رشتہ',
    familyRelParent: 'مات و پت', familyRelSibling: 'براس یا گوہار', familyRelSpouse: 'زال یا مرد', familyRelFriend: 'دوست', familyRelCaregiver: 'مراقبت کننک',
    familyEmailLabel: 'ای میل', familyEmailPlaceholder: 'name@example.com', familySendingInvite: 'وارگ بیت…', familySendInviteBtn: 'دعوت وارگ',
    familySosConfirmTitle: 'خودءِ حلقے ءَ الرٹ وارگ؟', familySosWithLocation: 'توئی SOS ءَ توئی زندہ مقام شامل بیت.',
    familySosWithoutLocation: 'توئی SOS ءَ توئی زندہ مقام شامل نہ بیت.', familyRespondNote: 'توئی خانواده LifeLink ذریعہ ءَ جواب دئے کنت.',
    familySignInInvite: 'خانواده عضو ءِ بلاگ ءِ واستہ سائن اِن بکن.', familyInviteSent: 'دعوت ای میل وارگ بوت.', familyInviteError: 'دعوت وارگ نہ بوت. دوباره تلاش کن.',
    familySignInLocation: 'مقام ءِ اجازتانی تازہ کنگ ءِ واستہ سائن اِن بکن.', familyLocationError: 'مقام ءِ اجازت تازہ نہ بوت.',
    familySignInHandoff: 'گروہی زنگ انتقال ءِ پہش سائن اِن بکن.', familyHandoffSentPrefix: 'گروہی زنگ انتقال وارگ بوت', familyHandoffError: 'گروہی زنگ انتقال نہ بوت.',
    familyLocationDenied: 'مقام ءِ رسائی رد بوت، اے واستہ SOS بے مقام ءَ وارگ بوت.',
    offEyebrow: 'LifeLink / ڈیوائس آمادگی', offH1: 'ہر وہد کہ سگنال خاموش بیت.', offLead: 'لازم چیز نظر ءَ نگہ دار، بدان کہ چہ کیش بوتگ، و حساس تبدیلی ءِ پہش دوباره رابطہ کن.',
    offOnline: 'تو آنلاین ئے', offOffline: 'تو آفلاین ئے', offOnlineDesc: 'زندہ اقدام دستیاب انت.', offOfflineDesc: 'تنہا بوانگ ءِ کیش بوتگ مراقبت دستیاب انت.',
    offDonorCache: 'عطیہ داتک ءِ کیش', offDonorSingular: 'عطیہ داتک', offDonorPlural: 'عطیہ داتکان', offDonorCacheDesc: 'ایی ڈیوائس ءَ ذخیره بوتگ تازہ عطیہ داتک کارت.', offViewDonors: 'عطیہ داتکان ببین',
    offMedicineCache: 'دارو ءِ کیش', offReminderSingular: 'یادداشت', offReminderPlural: 'یادداشتان', offMedicineCacheDesc: 'کیش بوتگ دارو شیدول، گیپتگ حالت ہمرا.', offOpenSchedule: 'شیدول باز کن',
    offBeforeTravel: 'سفر ءَ پہش', offPlanH2: 'یک نکو منصوبہ یک سخت گپ ءَ گیشتر کنت.',
    offStep1Title: 'تازہ شیدول باز کن', offStep1Desc: 'دارو ءِ کیش ءَ مقدار ءِ وقت تایید کن.',
    offStep2Title: 'شفاخانے ءِ راہ ذخیره کن', offStep2Desc: 'راہانی ءِ واستہ کنکشن لوڑیت، اے واستہ وتگ ءِ پہش باز کن.',
    offStep3Title: 'حساس اقدامانی ءِ واستہ دوباره رابطہ کن', offStep3Desc: 'SOS، بلاگ، دستیابی، و گیپتگ ءِ تازہ کاری تنہا امن سرور ذریعہ ءَ وارگ بنت.',
    offPrivacyTitle: 'ایی ڈیوائس ءَ رازداری', offPrivacyH2: 'کیش بوتگ ڈیٹا محلی مانیت.',
    offPrivacyDesc: 'LifeLink عطیہ داتک کارت و دارو یادداشتان ایی براؤزر ءَ ذخیره کنت تاں سگنال ءِ بے ہم مراقبت منصوبہ سودمند مانیت. کیش لاگ کنگ ءِ واستہ ایی براؤزر پاک کن.',
    offClearCache: 'محلی کیش پاک کن', offClearedMsg: 'محلی عطیہ داتک و دارو کیش پاک بوت.',
    inboxEyebrow: 'LifeLink / جواب انباکس', inboxH1: 'الرٹس، میچ، و پیام ہا.',
    inboxLead: 'عطیہ داتکان ایتان درخواستان ببینت. درخواست داتکان ایتان منظور بوتگ میچ و نوکین نجی چیٹ پیام ببینت.',
    inboxOpenChats: 'نجی چیٹ باز کن', inboxDonorAlerts: 'عطیہ داتک الرٹس', inboxRequestsMatch: 'انت درخواست کہ توء ہمرا میل کنت', inboxUnitsSuffix: 'واحد',
    inboxAccept: 'قبول کن و گپ بزن', inboxDecline: 'دستیاب نیست', inboxNoAlerts: 'ہم اکنون هیچ عطیہ داتک الرٹ نیست. ہر وہد کہ مناسب درخواست ایت، LifeLink توء ءَ خبر دیت.',
    inboxAppNotifs: 'ایپ ءِ اندرین خبرتیاں', inboxKeepClose: 'مہم گپ ہا نزیک نگہ دار.', inboxMarkRead: 'بوانگ بوتگ نشان کن', inboxNoNotifs: 'ہنوز هیچ خبر نیست.',
    inboxSignInH1: 'الرٹس دیدن ءِ واستہ سائن اِن بکن.', inboxSignInDesc: 'منظور بوتگ میچ، عطیہ داتک درخواست، و نوکین چیٹ پیام ایتان نمایان بنت.',
    inboxLoadError: 'خبرتیاں ہم اکنون دستیاب نیست.', inboxRespondError: 'ایی جواب ذخیره نہ بوت.',
    roomsEyebrow: 'LifeLink / نجی مراقبت اتاق', roomsH1: 'آرام ءَ ہمآہنگ کن.', roomsLead: 'تنہا منظور بوتگ عطیہ داتک-درخواست داتک میچ نجی چیٹ اتاقانی ءَ درگ کنت.',
    roomsBackAlerts: 'الرٹس ءَ گشت', roomsPrivateMatch: 'نجی میچ', roomsOpenChat: 'چیٹ باز کن',
    roomsEmpty: 'ہنوز هیچ نجی میچ اتاق نیست. عطیہ داتک الرٹ قبول کن یا انتظار کن کہ درخواست داتک توئی جواب ءَ قبول کنت.',
    roomsAccessEyebrow: 'LifeLink / نجی چیٹ', roomsSignInH1: 'چیٹانی باز کنگ ءِ واستہ سائن اِن بکن.',
    roomChatBackLink: 'نجی مراقبت اتاق', roomChatDefaultTitle: 'نجی میچ چیٹ', roomChatAlertsBtn: 'الرٹس', roomChatYou: 'شمو',
    roomChatEmpty: 'تاہنون ہچ پیغام نیست. شفاخانہ ءِ تفصیل ءَ تایید بکن و امن ءَ ہمآہنگ بکن.', roomChatPlaceholder: 'واضح و ادبی پیغام بنویس…',
    roomChatSend: 'وارگ کن', roomChatSignInH1: 'ای اتاق ءِ باز کنگ ءِ واستہ سائن اِن بکن.', roomChatSendError: 'پیغام وارگ نہ بوت.',
  },
  zh: {
    find: '查找血液', request: '发起用血请求', assistant: '健康 AI', signIn: '登录 / Log in',
    eyebrow: '巴基斯坦 / 紧急响应网络', hero: '善意的人，在正确的时刻。', description: 'LifeLink 在紧急情况下帮助家庭找到匹配的献血者，并提供清晰的下一步。',
    browse: '浏览可用献血者', start: '发起请求', donors: '可用献血者', requests: '进行中的请求',
    viewAll: '查看全部', privacy: '安全匹配前，公开联系方式会被隐藏。',
    askTitle: '谨慎提问，清楚了解。', askDescription: '用自己的语言描述健康问题。助手只提供一般信息，并始终建议咨询医生。',
    send: '询问助手', placeholder: '例如：吃香蕉后胃痛和胀气……', doctor: '请务必咨询合格医生。助手不会诊断或开药。',
    loading: '正在加载实时数据…', unavailable: '实时数据暂不可用，请稍后重试。', noDonors: '目前没有匹配的献血者。', noRequests: '目前没有进行中的用血请求。',
    navDonors: '献血者', navHospitals: '医院', navElderCare: '老人护理', navFamily: '家庭', navMessages: '消息', navAdmin: '管理',
    onlineStatus: '在线', offlineStatus: '离线',
    notifications: '通知', markAllRead: '全部标为已读', allCaughtUp: '全部已读 ✓', viewAllAlerts: '查看所有提醒 →',
    footerBrand: 'LifeLink 急诊血液', footerTag: '为巴基斯坦提供隐私优先协调', offlinePlan: '离线护理计划',
    heroPill: '巴基斯坦响应网络 — 实时', heroH1a: '拯救一条生命。', heroH1b: '就在现在。',
    heroLead: 'LifeLink 在几分钟内将家庭与匹配的献血者连接起来 — 每一步都保护隐私与尊严。',
    browseDonors: '浏览献血者', trustedBy: '信赖于', donorsCount: '献血者', citiesCount: '城市', responseCount: '响应', privateCount: '私密',
    networkLive: '实时 — 巴基斯坦', networkUptime: '网络全天候在线',
    f1Title: '找到下一步安全措施', f1Body: '血型、供应、资格和位置一目了然。',
    f2Title: '照顾整个家庭圈', f2Body: '在紧张时刻，将药物、家庭提醒、医院和电话保持触手可及。',
    f3Title: '隐私优先设计',
    card1Label: '01 / 医院', card1Title: '了解哪里有护理资源。', card1Body: '比较急诊能力，联系正确部门，获取路线指引。', card1Link: '查看目录 →',
    card2Label: '02 / 老人护理', card2Title: '让每次用药更简单。', card2Body: '简单提醒、用药追踪和语音辅助SOS。', card2Link: '查看用药计划 →',
    card3Label: '03 / 家庭圈', card3Title: '让您的家人近在咫尺。', card3Body: '分享位置信号，发送提醒，传递群组通话。', card3Link: '查看家庭圈 →',
    offlineReady: '离线可用', offlineTitle: '护理不会因信号弱而停止。', offlineBody: '献血者和药物数据可在此设备上保持可用。', viewOffline: '查看离线面板',
    careNetwork: '护理网络', siShowEyebrow: '巴基斯坦 / 护理网络', siShowH1: '优质护理从正确的连接开始。',
    siShowP: '一种更从容的方式来寻找血液、支持家庭，并在每个关键时刻采取下一步安全措施。',
    siFeat1Title: '找到献血者', siFeat1Sub: '已验证的匹配献血者', siFeat2Title: '共同护理', siFeat2Sub: '药物、医院、家庭',
    siPrivate: '隐私优先设计', siAvailable: '随时可用',
    siPanelEyebrow: '欢迎回来', siBack: '返回主页', siH2: '登录 LifeLink。', siP: '前往您的血液和护理仪表板。',
    siTrust: '您的账户将您的护理圈保存在一个安全的地方。',
    suShowEyebrow: '加入响应网络', suShowH1: '因为您，有人能及时获得帮助。',
    suShowP: '创建一个安全的档案，用于献血、请求支持，并在关键时刻让您的家人随时联系。',
    suFeat1Title: '放心献血', suFeat1Sub: '资格要求清晰', suFeat2Title: '护理近在身边', suFeat2Sub: '家庭和药物支持',
    suPrivate: '隐私优先设计', suFor: '专为巴基斯坦打造',
    suPanelEyebrow: '初次使用？', suBack: '返回主页', suH2: '创建您的 LifeLink 账户。', suP: '加入一个更安全、更从容的护理网络。',
    suTrust: '您的档案受到保护并由您掌控。',
    dbEyebrow: 'LifeLink / 仪表板', welcomeBack: '欢迎回来，', dbSub: '您的献血者网络 — 实时覆盖巴基斯坦。',
    reqBloodBtn: '用血请求', browseDonorsBtn: '浏览献血者', messagesBtn: '消息',
    bloodGroupLabel: '血型', requestsRespondedLabel: '已响应请求', livesImpactedLabel: '影响生命数', cityLabel: '城市',
    donorStatusTitle: '献血者状态', notRegistered: '尚未注册为献血者。', registerNow: '立即注册',
    availableEmergency: '可用于紧急情况', onStandby: '待机中', manageProfile: '管理档案 →',
    activeMatchesTitle: '活跃配对', noActiveMatches: '目前没有活跃的配对室。', createRequest: '发起请求', matchRoomLabel: '配对室',
    recentAlertsTitle: '最近提醒', seeAll: '查看全部 →', allCaughtUpAlerts: '所有提醒均已查看。',
    hospitalsLabel: '医院', hospitalsDesc: '在附近找到急诊护理',
    elderCareLabel: '老人护理', elderCareDesc: '用药提醒和SOS',
    familyCircleLabel: '家庭圈', familyCircleDesc: '让家人近在咫尺',
    healthAILabel: '健康AI', healthAIDesc: '询问资格和症状问题',
    signInDash: '登录以查看您的仪表板。', signInDashBody: '您的献血者状态、配对和提醒将在此显示。',
    donateTitle: '放心献血。', donateSubtitle: '自我筛查，分享您的献血者详情，并选择何时可以响应。',
    stepScreen: '筛查', stepProfile: '档案', stepReady: '就绪',
    step1Title: '步骤1 / 快速资格检查', step1Desc: '这仅供参考；经过培训的血库工作人员将做出最终决定。',
    ageLabel: '年龄', lastDonationLabel: '上次献血日期', healthyCheck: '我今天感觉良好，没有活跃疾病',
    checkingElig: '正在检查资格…', continueSafely: '安全继续',
    step2Title: '步骤2 / 献血者档案', step2Desc: '联系方式在接受配对室之前受到保护。',
    fullNameLabel: '全名', provinceLabel: '省份', areaLabel: '地区', phoneLabel: '电话', prefContactLabel: '首选联系方式',
    availCheck: '我可以响应紧急请求',
    creatingProfile: '正在创建档案…', createDonorProfile: '创建献血者档案',
    readyToHelp: '您已准备好提供帮助。', openMyProfile: '打开我的档案', viewAlertsBtn: '查看提醒',
    beforeDonate: '献血前', donateTip1: '多喝水，充分休息。', donateTip2: '携带身份证件。',
    donateTip3: '让经过培训的工作人员确认资格。', donateTip4: '不要在公共聊天中分享敏感信息。',
    signInToRegister: '注册前请先登录。', signInToRegisterDesc: '每个献血者档案都与一个安全账户相关联。',
    requestTitle: '请求适合的帮助。', requestDesc: '分享详情 — 我们将立即在您的城市找到兼容的可用献血者。',
    privateMatching: '私密配对', stepDetails: '详情', stepMatch: '配对', stepChat: '聊天',
    patientDetails: '患者详情', patientDetailsDesc: '仅分享献血者需要采取行动的信息。联系信息在连接之前保持私密。',
    patientNameLabel: '患者姓名', unitsNeeded: '所需单位', emergencyLevelLabel: '紧急级别',
    hospitalNameLabel: '医院名称', areaOrSector: '地区/区域', requiredByLabel: '需要截止时间', dateTimeHint: '请选择未来的日期和时间。',
    attendantName: '陪同人姓名', attendantPhone: '陪同人电话', additionalNotes: '附加说明', optionalLabel: '（可选）',
    findDonors: '查找匹配献血者 →', searchingDonors: '正在搜索兼容的献血者…',
    whatHappensNext: '接下来会发生什么？', nextStep1: 'LifeLink 在您的城市找到兼容的可用献血者。', nextStep2: '您选择一位献血者并开启私信。', nextStep3: '献血者立即收到电子邮件通知。', nextStep4: '安全协调 — 输血前在医院血库进行确认。',
    criticalRequest: '⚠ 危急请求', criticalDesc: '对于危及生命的紧急情况，也请直接联系您所在城市的血库和医院急诊台。',
    editDetails: '修改详情', availableLabel: '可用', standbyLabel: '待机',
    signInReq: '请登录以请求血液。', signInReqDesc: '您的请求和献血者聊天必须与安全账户相关联。',
    donorsPageDesc: '按血型和城市浏览兼容的献血者卡片。', liveDirectory: '实时目录', deviceCache: '设备缓存',
    cancelBtn: '取消', messageToLabel: '发送消息给', subjectLabel: '主题', messageLabel: '消息', sendingBtn: '发送中…', sendMessageBtn: '发送消息',
    requestsPageDesc: '活跃请求以医院和紧急程度上下文显示。', tryAgain: '重试',
    requestsEyebrow: 'LifeLink / 紧急需求', noRequestsDesc: '当家庭提交紧急请求时，将在此显示。',
    unitSingle: '单位所需', unitPlural: '单位所需', requiredByPrefix: '需要截止', openBtn: '打开',
    donorDetailsLabel: '献血者详情',
    saveChanges: '保存更改',
    prNeedBlood: '需要血液？', prRequestBlood: '请求血液', prRequestBloodDesc: '分享医院和紧急程度 — 匹配的献血者将收到通知。',
    prInboxLabel: '响应收件箱', prAlertsMessages: '提醒和消息', prAlertsDesc: '献血者请求、配对和私聊。',
    prFindDonor: '查找献血者', prBrowseDesc: '按血型和地点搜索附近已验证的献血者。',
    prNoProfile: '暂无献血者档案', prNoProfileDesc: '注册成为献血者以出现在紧急搜索中并帮助挽救生命。',
    prRegisterDonor: '注册为献血者', prSignInH1: '登录查看您的档案。', prSignInDesc: '登录后，您的献血者详情、提醒和私聊将显示在此处。',
    donorsEyebrow: 'LifeLink / 发现', yearsLabel: '岁', msgBtn: '发消息',
    composerToLabel: '发消息给', composerSubjectPlaceholder: '血液协调请求…',
    composerMsgPlaceholder: '请介绍您自己并描述您的需求。献血者将收到电子邮件通知。',
    liveDataUnavailable: '实时献血者数据暂不可用。', staleNotice: '网络不可用期间显示您最近缓存的献血者。',
    noMatchingDonors: '目前没有匹配的献血者。', tryAnotherCity: '请尝试其他城市，或等待网络刷新后再查看。',
    savingLabel: '保存中…', listeningLabel: '正在聆听', readyLabel: '准备就绪', confirmTitle: '请确认', confirmSosBtn: '确认求救',
    familySendSos: '发送家庭求救', familySignInSosMsg: '使用家庭求救前请登录。', familySignInSendSos: '发送家庭求救前请登录。',
    familySosSent: '求救信息已发送给您的家庭圈。', familySosError: '求救信息发送失败。如情况紧急，请立即拨打当地急救电话。', inboxSignInBtn: '登录',
    msgEyebrow: 'LifeLink / 消息', msgConversationsTitle: '对话。', msgConversationsDesc: '与献血者基于工单的消息。每段对话都是私密且有记录的。',
    msgEmptyTitle: '暂无对话。', msgEmptyDesc: '前往可用献血者列表，点击任意卡片上的消息按钮。', msgWithPrefix: '与',
    msgLoadError: '无法加载对话。', msgBackToMessages: '← 消息', msgThreadEmpty: '暂无消息。请在下方开始对话。',
    msgReplyPlaceholder: '输入您的回复…献血者将收到电子邮件通知。', msgSending: '发送中…', msgSendReply: '发送回复', msgReplyError: '回复发送失败。',
    aiNewChat: '新对话', aiConversationsLabel: '对话记录', aiNoConversations: '暂无对话记录', aiDeleteTitle: '删除',
    aiEmergencyTitle: '🚨 紧急情况？', aiEmergencyBody: '呼吸困难、胸痛、严重出血——请拨打 1122 或前往最近的医院。',
    aiPrivacyNote: '🔒 请勿在此聊天中透露姓名、身份证、电话或地址。', aiMenuAria: '菜单',
    aiTopbarName: 'LifeLink 健康助手', aiTopbarSub: '仅提供一般指导 · 非诊断',
    aiWelcomeBody: '请描述您的症状——可以用中文、英文，或任何语言。\n我将提供安全的一般性指导。这不是诊断。',
    aiChip1: '🌡️ 发烧和头痛', aiChip2: '💪 手臂疼痛', aiChip3: '🩸 献血', aiChip4: '❤️ 胸痛', aiChip5: '👶 儿童发烧', aiChip6: '💉 血糖控制',
    aiChip1Prompt: '我发烧还头痛，该怎么办？', aiChip2Prompt: '我的左臂疼，这严重吗？', aiChip3Prompt: '献血需要哪些条件？', aiChip4Prompt: '我胸痛，该怎么办？', aiChip5Prompt: '我的孩子发烧了，在家该怎么办？', aiChip6Prompt: '请给我控制血糖（糖尿病）的建议',
    aiInputPlaceholder: '输入您的症状或健康问题…（中文 / 英文）', aiSendTitle: '发送（Enter）',
    aiDisclaimer: 'LifeLink 健康 AI · 仅提供一般信息 · 请务必咨询合格医生 · 紧急情况：1122',
    aiErrorMessage: '助手暂时不可用。如症状严重，请立即联系医生或急诊科。',
    hospEyebrow: 'LifeLink / 医疗目录', hospH1: '医院信息，不靠猜测。', hospLead: '出发前查看急诊台、血库容量及最新更新。',
    hospLiveNote: '实时校验的最新状态', hospCacheNote: '仅供查看的缓存', hospSearchLabel: '搜索医院', hospSearchPlaceholder: '名称、城市或地区', hospRefreshBtn: '刷新目录',
    hospLoadError: '无法加载医院目录。', hospEmptyTitle: '未找到匹配的机构。', hospEmptyDesc: '请尝试其他城市或浏览完整目录。',
    hospLastReported: '最后报告', hospEmergencyDesk: '急诊台', hospContactFacility: '联系机构', hospBedCapacity: '床位容量', hospNotReported: '未报告',
    hospAvailableSuffix: '可用', hospOxygen: '氧气', hospCheckBeforeTravel: '出发前请确认',
    hospCapacityNotReported: '容量未报告', hospCapacityAvailable: '容量充足', hospCapacityLimited: '容量有限',
    hospGetDirections: '获取路线', hospCallDesk: '致电急诊台', hospMarkUnavailable: '标记为不可用', hospMarkAvailable: '标记为可用', hospSignInUpdate: '登录以更新',
    hospDefaultName: '医院', hospDefaultAddress: '未提供地址', hospUpdateError: '状态更新失败，请重试。', hospDefaultCity: '巴基斯坦',
    elderEyebrow: 'LifeLink / 老年护理', elderH1: '温和有序的用药习惯。', elderLead: '为服药者及照护家人提供清晰、简单的步骤。',
    elderToday: '今天', elderOfWord: '共', elderDosesMarked: '剂已标记为已服用', elderSignInNotice: '登录以加载您的个人用药计划并保存进度。',
    elderLoadError: '无法加载您的用药计划。', elderOfflineNotice: '您当前处于离线状态。这是本设备的缓存计划；更新服药记录需要联网。',
    elderEmptyTitle: '暂无用药提醒。', elderEmptyDesc: '在下方添加下一剂药物，让整个家庭圈了解计划。', elderSetTime: '设置时间',
    elderTakenLabel: '已服用', elderMarkTaken: '标记为已服用', elderMarkTakenDose: '标记该次已服用', elderDosesTodayLabel: '次/今日', elderRemoveBtn: '删除', elderRemoveConfirmTitle: '删除提醒？', elderRemoveConfirmBody: '此用药提醒及其记录将被永久删除。', elderRemoveConfirmBtn: '确认删除', elderVoiceSafety: '语音安全响应', elderNeedHelp: '现在需要帮助吗？',
    elderMedNote: '记住服药时间', elderFamilyNotifyNote: '通知家人寻求帮助', elderTakenSmall: '已服用', elderPendingSmall: '待服用',
    elderSosDesc: '说出"SOS"或使用按钮。LifeLink 在发送警报给您的家庭圈前会要求确认。',
    elderListeningSos: '正在聆听 SOS…', elderActivateSos: '启用语音求救', elderBuildPlan: '制定计划', elderAddReminder: '添加提醒',
    elderAddReminderDesc: '使用处方上的名称和简单的时间。', elderSignInHint: '登录以保存提醒并追踪服药情况。',
    elderMedName: '药物名称', elderDosage: '剂量', elderDosagePlaceholder: '1 片', elderFrequency: '频率',
    elderFreqDaily: '每日', elderFreqTwice: '每日两次', elderFreqWeekly: '每周', elderFreqAsNeeded: '按需', elderTime: '时间',
    elderAdding: '添加中…', elderAddReminderBtn: '添加提醒', elderSosConfirmTitle: '发送家庭求救？',
    elderSosConfirmBody: '这将通知您的 LifeLink 家庭圈。如情况危急或症状严重，请立即使用急救服务。',
    elderValidationMsg: '请填写名称、剂量和时间。', elderSignInSaveMsg: '登录以保存用药计划。', elderSaveError: '提醒保存失败，请重试。',
    elderSignInTakenMsg: '登录以记录已服用剂量。', elderTakenError: '该剂量记录失败，请重试。',
    elderNoSosPhrase: '未检测到求救语句。请重试或使用确认按钮。',
    familyEyebrow: 'LifeLink / 家庭圈', familyH1: '会响应的人。', familyLead: '选择谁接收警报、您分享哪些信息，以及何时接手群组通话。',
    familyCircleMembers: '家庭圈成员', familyLoadError: '无法加载您的家庭圈。', familySignInNotice: '登录以加载您的个人家庭圈并发送警报。',
    familyDefaultMemberName: '家庭成员', familyDefaultRelation: '信任关系',
    familyYourCircle: '您的家庭圈', familyPrivateDefault: '默认私密', familyStartTrusted: '从一位信任的人开始',
    familyEmptyTitle: '暂无家庭成员。', familyEmptyDesc: '邀请一位信任的人以接收安全警报。', familyReadyAlerts: '准备接收警报',
    familyHandoffBtn: '转接通话', familyHandingOff: '转接中…', familyAllowLocation: '允许位置信息',
    familyLocationControls: '位置控制', familyShareNeeded: '仅分享必要的信息。',
    familyLocationDesc: '除非您选择分享，您的实时位置默认为关闭。此设置适用于新的求救警报。',
    familyLocationOn: '位置共享已开启', familyLocationOff: '位置共享已关闭',
    familyLocationOnDesc: '您的家庭圈可以在警报期间找到您。', familyLocationOffDesc: '求救信息将不包含您的实时位置。',
    familyRecentAlerts: '最近的警报', familyNoAlerts: '此家庭圈暂无警报。', familyAlertFallback: '家庭警报', familyRecently: '最近',
    familyGrowCircle: '扩大家庭圈', familyInviteTitle: '邀请一位信任的亲属。', familyInviteDesc: '每当您发送家庭求救时，他们将收到紧急警报邮件。',
    familySignInActions: '登录以邀请、拨打电话或发送家庭警报。', familyNameLabel: '姓名', familyRelation: '关系',
    familyRelParent: '父母', familyRelSibling: '兄弟姐妹', familyRelSpouse: '配偶', familyRelFriend: '朋友', familyRelCaregiver: '照护者',
    familyEmailLabel: '电子邮箱', familyEmailPlaceholder: 'name@example.com', familySendingInvite: '发送中…', familySendInviteBtn: '发送邀请',
    familySosConfirmTitle: '向您的家庭圈发送警报？', familySosWithLocation: '您的求救信息将包含实时位置。',
    familySosWithoutLocation: '您的求救信息将不包含实时位置。', familyRespondNote: '您的家人可以通过 LifeLink 回复。',
    familySignInInvite: '登录以邀请家庭成员。', familyInviteSent: '邀请邮件已发送。', familyInviteError: '邀请发送失败，请重试。',
    familySignInLocation: '登录以更新位置权限。', familyLocationError: '位置权限更新失败。',
    familySignInHandoff: '转接群组通话前请登录。', familyHandoffSentPrefix: '群组通话转接已发送给', familyHandoffError: '群组通话转接失败。',
    familyLocationDenied: '位置访问被拒绝，求救信息已在未包含位置的情况下发送。',
    offEyebrow: 'LifeLink / 设备准备', offH1: '信号中断时的保障。', offLead: '保留重要信息在手边，了解已缓存的内容，并在敏感操作前重新联网。',
    offOnline: '您已在线', offOffline: '您已离线', offOnlineDesc: '实时操作可用。', offOfflineDesc: '仅可查看已缓存的护理信息。',
    offDonorCache: '献血者缓存', offDonorSingular: '献血者', offDonorPlural: '献血者', offDonorCacheDesc: '本设备上保存的最近献血者卡片。', offViewDonors: '查看献血者',
    offMedicineCache: '用药缓存', offReminderSingular: '提醒', offReminderPlural: '提醒', offMedicineCacheDesc: '已缓存的用药计划，包含服用状态。', offOpenSchedule: '打开计划',
    offBeforeTravel: '出发前', offPlanH2: '一个小小的计划能避免一次困难的时刻。',
    offStep1Title: '打开最新计划', offStep1Desc: '从用药缓存中确认服药时间。',
    offStep2Title: '保存去医院的路线', offStep2Desc: '路线需要联网，请在出发前打开。',
    offStep3Title: '敏感操作请重新联网', offStep3Desc: '求救、邀请、可用状态及服药记录的更新仅通过安全服务器发送。',
    offPrivacyTitle: '本设备上的隐私', offPrivacyH2: '缓存数据保留在本地。',
    offPrivacyDesc: 'LifeLink 将献血者卡片和用药提醒保存在此浏览器中，以便在没有网络信号时护理计划依然有用。清除缓存请清理此浏览器。',
    offClearCache: '清除本地缓存', offClearedMsg: '本地献血者和用药缓存已清除。',
    inboxEyebrow: 'LifeLink / 响应收件箱', inboxH1: '警报、匹配与消息。',
    inboxLead: '献血者在此查看请求。求助者在此查看已接受的匹配和新的私聊消息。',
    inboxOpenChats: '打开私聊', inboxDonorAlerts: '献血者警报', inboxRequestsMatch: '与您匹配的请求', inboxUnitsSuffix: '单位',
    inboxAccept: '接受并聊天', inboxDecline: '不可用', inboxNoAlerts: '目前没有献血者警报。当匹配的请求出现时，LifeLink 会通知您。',
    inboxAppNotifs: '应用内通知', inboxKeepClose: '让重要时刻近在咫尺。', inboxMarkRead: '标记为已读', inboxNoNotifs: '暂无通知。',
    inboxSignInH1: '登录以查看警报。', inboxSignInDesc: '已接受的匹配、献血者请求和新聊天消息将显示在此处。',
    inboxLoadError: '通知暂时不可用。', inboxRespondError: '该回复未能保存。',
    roomsEyebrow: 'LifeLink / 私密护理室', roomsH1: '从容协调。', roomsLead: '只有已接受的献血者与求助者匹配才能进入私聊室。',
    roomsBackAlerts: '返回警报', roomsPrivateMatch: '私密匹配', roomsOpenChat: '打开聊天',
    roomsEmpty: '暂无私密匹配聊天室。请接受献血者警报，或等待求助者接受您的回复。',
    roomsAccessEyebrow: 'LifeLink / 私聊', roomsSignInH1: '登录以打开聊天。',
    roomChatBackLink: '私密护理室', roomChatDefaultTitle: '私密匹配聊天', roomChatAlertsBtn: '警报', roomChatYou: '你',
    roomChatEmpty: '暂无消息。请确认医院详情并安全协调。', roomChatPlaceholder: '写一条清晰、礼貌的消息…',
    roomChatSend: '发送', roomChatSignInH1: '登录以打开此聊天室。', roomChatSendError: '消息发送失败。',
  },
};

const LANGUAGE_STORAGE_KEY = 'lifelink.language';
const SUPPORTED_LANGUAGES: Language[] = ['en', 'ur', 'pa', 'ps', 'sd', 'bal', 'zh'];

function readStoredLanguage(): Language {
  if (typeof localStorage === 'undefined') return 'en';
  try {
    const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return (SUPPORTED_LANGUAGES as string[]).includes(stored || '') ? (stored as Language) : 'en';
  } catch {
    return 'en';
  }
}

function applyLanguageToDocument(language: Language) {
  if (typeof document === 'undefined') return;
  document.documentElement.dir = ['ur', 'pa', 'ps', 'sd', 'bal'].includes(language) ? 'rtl' : 'ltr';
  document.documentElement.lang = language;
}

@Injectable({ providedIn: 'root' })
export class LanguageService {
  readonly language = signal<Language>(readStoredLanguage());
  readonly supported: { code: Language; label: string }[] = [
    { code: 'en', label: 'English' }, { code: 'ur', label: 'Urdu / اردو' }, { code: 'pa', label: 'Punjabi / پنجابی' },
    { code: 'ps', label: 'Pashto / پښتو' }, { code: 'sd', label: 'Sindhi / سنڌي' }, { code: 'bal', label: 'Balochi / بلوچی' }, { code: 'zh', label: 'Chinese / 中文' },
  ];
  constructor() {
    applyLanguageToDocument(this.language());
  }
  setLanguage(language: Language) {
    this.language.set(language);
    applyLanguageToDocument(language);
    if (typeof localStorage !== 'undefined') {
      try { localStorage.setItem(LANGUAGE_STORAGE_KEY, language); } catch { /* storage unavailable */ }
    }
  }
  t(key: string): string { return copy[this.language()][key] ?? copy.en[key] ?? key; }
}

@Injectable({ providedIn: 'root' })
export class OfflineService {
  readonly online = signal(typeof navigator === 'undefined' ? true : navigator.onLine);
  readonly cachedDonors = signal<Donor[]>([]);
  readonly cachedMedicines = signal<Medicine[]>([]);
  private readonly donorKey = 'lifelink.cached.donors';
  private readonly medicineKey = 'lifelink.cached.medicines';

  constructor() {
    this.readCaches();
    window.addEventListener('online', this.handleOnline);
    window.addEventListener('offline', this.handleOffline);
  }

  private handleOnline = () => this.online.set(true);
  private handleOffline = () => this.online.set(false);
  readCaches() {
    try {
      const donors = JSON.parse(localStorage.getItem(this.donorKey) || '[]') as Donor[];
      const medicines = JSON.parse(localStorage.getItem(this.medicineKey) || '[]') as Medicine[];
      this.cachedDonors.set(Array.isArray(donors) ? donors : []);
      this.cachedMedicines.set(Array.isArray(medicines) ? medicines : []);
    } catch {
      this.cachedDonors.set([]);
      this.cachedMedicines.set([]);
    }
  }
  cacheDonors(donors: Donor[]) {
    this.cachedDonors.set(donors);
    try { localStorage.setItem(this.donorKey, JSON.stringify(donors)); } catch { /* Storage can be unavailable in private browsing. */ }
  }
  cacheMedicines(medicines: Medicine[]) {
    this.cachedMedicines.set(medicines);
    try { localStorage.setItem(this.medicineKey, JSON.stringify(medicines)); } catch { /* Storage can be unavailable in private browsing. */ }
  }
  ngOnDestroy() {
    window.removeEventListener('online', this.handleOnline);
    window.removeEventListener('offline', this.handleOffline);
  }
}

export const ADMIN_EMAILS = ['muzammilzahid010@gmail.com', 'themustafatalks@gmail.com'];

export interface AppUser { id: string; email?: string; name?: string; picture?: string; }

export const authState = {
  loaded: signal(false),
  signedIn: signal(false),
  user: signal<AppUser | null>(null),
};

export function isAdmin(): boolean {
  const email: string | undefined = authState.user()?.email;
  return !!email && ADMIN_EMAILS.some(a => a.toLowerCase() === email.toLowerCase());
}

function getDisplayName(user: AppUser | null): string {
  if (!user) return '';
  return user.name || user.email?.split('@')[0] || 'Member';
}

// Session cookie is httpOnly and same-origin, so every /api/ request just
// needs to carry credentials — there is no bearer token to attach.
@Injectable()
export class ApiCredentialsInterceptor implements HttpInterceptor {
  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    if (!req.url.startsWith('/api/')) return next.handle(req);
    return next.handle(req.clone({ withCredentials: true }));
  }
}

/**
 * Restores the app session and starts the backend Google OAuth redirect flow.
 */
@Injectable({ providedIn: 'root' })
export class GoogleAuthService {
  private http = inject(HttpClient);
  private ngZone = inject(NgZone);
  private router = inject(Router);
  private initPromise?: Promise<void>;
  authError = signal('');

  init(): Promise<void> {
    if (this.initPromise) return this.initPromise;
    this.initPromise = this.doInit();
    return this.initPromise;
  }

  private async doInit(): Promise<void> {
    try {
      const res = await this.http
        .get<{ user: AppUser }>('/api/auth/session', { withCredentials: true })
        .toPromise();
      this.ngZone.run(() => {
        authState.user.set(res?.user ?? null);
        authState.signedIn.set(!!res?.user);
      });
    } catch {
      this.ngZone.run(() => {
        authState.user.set(null);
        authState.signedIn.set(false);
      });
    } finally {
      this.ngZone.run(() => authState.loaded.set(true));
    }

  }

  async renderButton(el: HTMLElement, mode: 'sign-in' | 'sign-up' = 'sign-in'): Promise<void> {
    await this.init();
    const params = new URLSearchParams(window.location.search);
    const err = params.get('error');
    if (err) {
      const errorMap: Record<string, string> = {
        oauth_state: 'Sign-in session expired. Please try again.',
        token_exchange: 'Could not complete sign-in. Please try again.',
        missing_token: 'Authentication token was not returned. Please try again.',
        auth_failed: 'Sign-in verification failed. Please try again.',
        auth_not_configured: 'Authentication is not configured on this server.',
      };
      this.ngZone.run(() => this.authError.set(errorMap[err] ?? 'Sign-in failed. Please try again.'));
    } else {
      this.ngZone.run(() => this.authError.set(''));
    }
    el.innerHTML = '';
    const link = document.createElement('a');
    link.href = '/api/login?returnTo=/dashboard';
    link.className = 'custom-google-btn';
    link.setAttribute('data-testid', mode === 'sign-up' ? 'signup-btn' : 'login-btn');
    const label = mode === 'sign-up' ? 'Create account' : 'Log in';
    link.innerHTML = `
      <span class="cgb-icon">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#c91544" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          <path d="m9 12 2 2 4-4"/>
        </svg>
      </span>
      <span class="cgb-text">${label}</span>
    `;
    el.appendChild(link);
  }

  async signOut(): Promise<void> {
    authState.user.set(null);
    authState.signedIn.set(false);
    window.location.href = '/api/logout?returnTo=/';
  }
}

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="auth-screen">
      <div class="auth-showcase">
        <div class="showcase-glow sg-1"></div>
        <div class="showcase-glow sg-2"></div>
        <div class="showcase-noise"></div>
        
        <div class="showcase-content">
          <a class="auth-brand" routerLink="/">
            <span class="brand-mark">
              <svg viewBox="0 0 36 44" width="22" height="27" aria-hidden="true" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M18 1C18 1 3 17 3 27C3 35.28 9.72 42 18 42C26.28 42 33 35.28 33 27C33 17 18 1 18 1Z" fill="#c91544"/><path d="M11 22C10 18 13 13 16 11" stroke="white" stroke-width="2.2" stroke-linecap="round" opacity="0.45"/><ellipse cx="18" cy="43.5" rx="2.8" ry="1.1" fill="#c91544" opacity="0.55"/></svg>
            </span>
            <div class="brand-text">
              <strong>LifeLink</strong>
              <small>{{ lang.t('careNetwork') }}</small>
            </div>
          </a>

          <div class="showcase-copy">
            <p class="showcase-eyebrow ll-reveal ll-visible ll-d1">{{ lang.t('siShowEyebrow') }}</p>
            <h1 class="showcase-h1 ll-reveal ll-visible ll-d2">{{ lang.t('siShowH1') }}</h1>
            <p class="showcase-lead ll-reveal ll-visible ll-d3">{{ lang.t('siShowP') }}</p>
            
            <div class="feature-pills ll-reveal ll-visible ll-d4">
              <div class="feature-pill glass">
                <div class="fp-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                </div>
                <div class="fp-text">
                  <strong>{{ lang.t('siFeat1Title') }}</strong>
                  <span>{{ lang.t('siFeat1Sub') }}</span>
                </div>
              </div>
              <div class="feature-pill glass">
                <div class="fp-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                </div>
                <div class="fp-text">
                  <strong>{{ lang.t('siFeat2Title') }}</strong>
                  <span>{{ lang.t('siFeat2Sub') }}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="showcase-footer ll-reveal ll-visible ll-d5">
            <span class="sf-item">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
              {{ lang.t('siPrivate') }}
            </span>
            <span class="sf-item">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              {{ lang.t('siAvailable') }}
            </span>
          </div>
        </div>
      </div>

      <div class="auth-panel">
        <div class="panel-inner ll-reveal ll-visible ll-d2">
          <div class="auth-panel-top">
            <span class="panel-eyebrow">{{ lang.t('siPanelEyebrow') }}</span>
            <a routerLink="/" class="back-link">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
              {{ lang.t('siBack') }}
            </a>
          </div>
          
          <div class="auth-panel-heading">
            <h2>{{ lang.t('siH2') }}</h2>
            <p>{{ lang.t('siP') }}</p>
          </div>
          
          <div #mount class="auth-mount"></div>
          
          <p class="auth-error-msg" *ngIf="googleAuth.authError()">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            {{ googleAuth.authError() }}
          </p>
          
          <div class="auth-trust-box">
            <div class="trust-ring">
              <span class="trust-dot"></span>
            </div>
            <p>{{ lang.t('siTrust') }}</p>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [],
})
export class SignInPageComponent implements OnInit, AfterViewInit, OnDestroy {
  public lang = inject(LanguageService);
  public googleAuth = inject(GoogleAuthService);
  @ViewChild('mount', { static: true }) mount!: ElementRef<HTMLDivElement>;
  ngOnInit() { document.documentElement.classList.add('auth-route'); }
  ngAfterViewInit() { this.googleAuth.renderButton(this.mount.nativeElement, 'sign-in'); }
  ngOnDestroy() { document.documentElement.classList.remove('auth-route'); }
}

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="auth-screen">
      <div class="auth-showcase">
        <div class="showcase-glow sg-1"></div>
        <div class="showcase-glow sg-2"></div>
        <div class="showcase-noise"></div>
        
        <div class="showcase-content">
          <a class="auth-brand" routerLink="/">
            <span class="brand-mark">
              <svg viewBox="0 0 36 44" width="22" height="27" aria-hidden="true" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M18 1C18 1 3 17 3 27C3 35.28 9.72 42 18 42C26.28 42 33 35.28 33 27C33 17 18 1 18 1Z" fill="#c91544"/><path d="M11 22C10 18 13 13 16 11" stroke="white" stroke-width="2.2" stroke-linecap="round" opacity="0.45"/><ellipse cx="18" cy="43.5" rx="2.8" ry="1.1" fill="#c91544" opacity="0.55"/></svg>
            </span>
            <div class="brand-text">
              <strong>LifeLink</strong>
              <small>{{ lang.t('careNetwork') }}</small>
            </div>
          </a>

          <div class="showcase-copy">
            <p class="showcase-eyebrow ll-reveal ll-visible ll-d1">{{ lang.t('suShowEyebrow') }}</p>
            <h1 class="showcase-h1 ll-reveal ll-visible ll-d2">{{ lang.t('suShowH1') }}</h1>
            <p class="showcase-lead ll-reveal ll-visible ll-d3">{{ lang.t('suShowP') }}</p>
            
            <div class="feature-pills ll-reveal ll-visible ll-d4">
              <div class="feature-pill glass">
                <div class="fp-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                </div>
                <div class="fp-text">
                  <strong>{{ lang.t('suFeat1Title') }}</strong>
                  <span>{{ lang.t('suFeat1Sub') }}</span>
                </div>
              </div>
              <div class="feature-pill glass">
                <div class="fp-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                </div>
                <div class="fp-text">
                  <strong>{{ lang.t('suFeat2Title') }}</strong>
                  <span>{{ lang.t('suFeat2Sub') }}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="showcase-footer ll-reveal ll-visible ll-d5">
            <span class="sf-item">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
              {{ lang.t('suPrivate') }}
            </span>
            <span class="sf-item">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>
              {{ lang.t('suFor') }}
            </span>
          </div>
        </div>
      </div>

      <div class="auth-panel">
        <div class="panel-inner ll-reveal ll-visible ll-d2">
          <div class="auth-panel-top">
            <span class="panel-eyebrow">{{ lang.t('suPanelEyebrow') }}</span>
            <a routerLink="/" class="back-link">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
              {{ lang.t('suBack') }}
            </a>
          </div>
          
          <div class="auth-panel-heading">
            <h2>{{ lang.t('suH2') }}</h2>
            <p>{{ lang.t('suP') }}</p>
          </div>
          
          <div #mount class="auth-mount"></div>
          
          <p class="auth-error-msg" *ngIf="googleAuth.authError()">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            {{ googleAuth.authError() }}
          </p>
          
          <div class="auth-trust-box">
            <div class="trust-ring">
              <span class="trust-dot"></span>
            </div>
            <p>{{ lang.t('suTrust') }}</p>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [],
})
export class SignUpPageComponent implements OnInit, AfterViewInit, OnDestroy {
  public lang = inject(LanguageService);
  public googleAuth = inject(GoogleAuthService);
  @ViewChild('mount', { static: true }) mount!: ElementRef<HTMLDivElement>;
  ngOnInit() { document.documentElement.classList.add('auth-route'); }
  ngAfterViewInit() { this.googleAuth.renderButton(this.mount.nativeElement, 'sign-up'); }
  ngOnDestroy() { document.documentElement.classList.remove('auth-route'); }
}

@Component({
  standalone: true,
  selector: 'app-root',
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, FormsModule, ],
  template: `
    <div class="app">
      <!-- Quran ayat banner — top of every page -->
      <div class="ayat-banner">
        <span class="ayat-arabic">وَمَنْ أَحْيَاهَا فَكَأَنَّمَا أَحْيَا النَّاسَ جَمِيعًا</span>
        <span class="ayat-sep">—</span>
        <span class="ayat-urdu">جس نے کسی ایک انسان کی جان بچائی، اس نے گویا پوری انسانیت کی جان بچائی</span>
        <span class="ayat-ref">سورة المائدة (32)</span>
      </div>

      <header class="topbar">
        <a class="brand" routerLink="/">
          <span class="brand-mark">
            <svg viewBox="0 0 36 44" width="22" height="27" aria-hidden="true" fill="none" xmlns="http://www.w3.org/2000/svg">
              <!-- main blood drop -->
              <path d="M18 1C18 1 3 17 3 27C3 35.28 9.72 42 18 42C26.28 42 33 35.28 33 27C33 17 18 1 18 1Z" fill="#c91544"/>
              <!-- inner shine -->
              <path d="M11 22C10 18 13 13 16 11" stroke="white" stroke-width="2.2" stroke-linecap="round" opacity="0.45"/>
              <!-- tip drop dripping down -->
              <ellipse cx="18" cy="43.5" rx="2.8" ry="1.1" fill="#c91544" opacity="0.55"/>
            </svg>
          </span>
          <span><strong>LifeLink</strong><small>Pakistan</small></span>
        </a>

        <!-- Desktop nav — all links in one row -->
        <nav class="desktop-nav" aria-label="Primary navigation">
          <a routerLink="/request-blood" routerLinkActive="active">{{ lang.t('request') }}</a>
          <a routerLink="/donors" routerLinkActive="active">{{ lang.t('navDonors') }}</a>
          <a routerLink="/hospitals" routerLinkActive="active">{{ lang.t('navHospitals') }}</a>
          <a routerLink="/elder-care" routerLinkActive="active">{{ lang.t('navElderCare') }}</a>
          <a routerLink="/family" routerLinkActive="active">{{ lang.t('navFamily') }}</a>
          <a routerLink="/assistant" routerLinkActive="active">{{ lang.t('assistant') }}</a>
          <a *ngIf="authSignedIn()" routerLink="/tickets" routerLinkActive="active">{{ lang.t('navMessages') }}</a>
          <a *ngIf="isAdmin()" routerLink="/admin" routerLinkActive="active" class="nav-admin">{{ lang.t('navAdmin') }}</a>
        </nav>

        <!-- Hamburger button — mobile only -->
        <button class="hamburger" [class.open]="menuOpen" (click)="toggleMenu($event)" aria-label="Menu" aria-expanded="menuOpen">
          <span></span><span></span><span></span>
        </button>

        <div class="top-actions">
          <a class="status-chip" [class.offline]="!offline.online()" routerLink="/offline"><span class="status-dot"></span>{{ offline.online() ? lang.t('onlineStatus') : lang.t('offlineStatus') }}</a>
          <select [ngModel]="lang.language()" (ngModelChange)="lang.setLanguage($event)" aria-label="Choose language"><option *ngFor="let item of lang.supported" [value]="item.code">{{ item.label }}</option></select>
          <button *ngIf="authSignedIn()" class="bell-btn" [class.has-unread]="unreadCount > 0" (click)="togglePanel($event)" aria-label="Notifications">
            <svg class="bell-svg" width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/></svg>
            <span class="bell-badge" *ngIf="unreadCount > 0">{{ unreadCount > 99 ? '99+' : unreadCount }}</span>
          </button>
          <span class="auth-controls">
            <ng-container *ngIf="authLoaded()">
              <div class="account-menu-wrap" *ngIf="authSignedIn(); else signedOutTpl" (click)="$event.stopPropagation()">
                <button type="button" class="account-trigger" data-testid="account-menu-btn" (click)="toggleAccountMenu($event)" [attr.aria-expanded]="accountMenuOpen" [attr.aria-label]="lang.t('accountMenuLabel')">
                  <span class="account-avatar">
                    <img *ngIf="authUser()?.picture as picture; else accountInitial" [src]="picture" alt="">
                    <ng-template #accountInitial>{{ displayName().charAt(0).toUpperCase() }}</ng-template>
                  </span>
                  <span class="account-trigger-copy">
                    <strong data-testid="user-name-display">{{ displayName() }}</strong>
                    <small data-testid="user-email-display">{{ authUser()?.email }}</small>
                  </span>
                  <svg class="account-chevron" [class.open]="accountMenuOpen" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><path d="m6 9 6 6 6-6"/></svg>
                </button>
                <div class="account-dropdown" *ngIf="accountMenuOpen">
                  <div class="account-dropdown-head">
                    <span class="account-avatar large">
                      <img *ngIf="authUser()?.picture as picture; else menuInitial" [src]="picture" alt="">
                      <ng-template #menuInitial>{{ displayName().charAt(0).toUpperCase() }}</ng-template>
                    </span>
                    <span><strong>{{ displayName() }}</strong><small>{{ authUser()?.email }}</small></span>
                  </div>
                  <nav class="account-links">
                    <a routerLink="/dashboard" (click)="accountMenuOpen=false">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>
                      {{ lang.t('accountDashboard') }}
                    </a>
                    <a routerLink="/profile" (click)="accountMenuOpen=false">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>
                      {{ lang.t('donorProfile') }}
                    </a>
                  </nav>
                  <button type="button" class="account-signout" data-testid="logout-btn" (click)="signOut()">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 17l5-5-5-5"/><path d="M15 12H3"/><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/></svg>
                    {{ lang.t('signOutBtn') }}
                  </button>
                </div>
              </div>
              <ng-template #signedOutTpl>
                <a class="signin" data-testid="header-signin-link" routerLink="/sign-in">{{ lang.t('signIn') }}</a>
              </ng-template>
            </ng-container>
          </span>
        </div>
      </header>
      <!-- Mobile nav drawer -->
      <div class="mobile-menu" [class.open]="menuOpen" (click)="menuOpen=false" aria-hidden="true">
        <nav (click)="$event.stopPropagation()">
          <a routerLink="/request-blood" routerLinkActive="active" (click)="menuOpen=false">{{ lang.t('request') }}</a>
          <a routerLink="/donors" routerLinkActive="active" (click)="menuOpen=false">{{ lang.t('navDonors') }}</a>
          <a routerLink="/hospitals" routerLinkActive="active" (click)="menuOpen=false">{{ lang.t('navHospitals') }}</a>
          <a routerLink="/elder-care" routerLinkActive="active" (click)="menuOpen=false">{{ lang.t('navElderCare') }}</a>
          <a routerLink="/family" routerLinkActive="active" (click)="menuOpen=false">{{ lang.t('navFamily') }}</a>
          <a routerLink="/assistant" routerLinkActive="active" (click)="menuOpen=false">{{ lang.t('assistant') }}</a>
          <a *ngIf="authSignedIn()" routerLink="/tickets" routerLinkActive="active" (click)="menuOpen=false">{{ lang.t('navMessages') }}</a>
          <a *ngIf="isAdmin()" routerLink="/admin" routerLinkActive="active" (click)="menuOpen=false">{{ lang.t('navAdmin') }}</a>
        </nav>
      </div>

      <!-- Notification panel rendered outside topbar to avoid backdrop-filter stacking context -->
      <div class="notif-panel" *ngIf="panelOpen && authSignedIn()" (click)="$event.stopPropagation()">
        <div class="np-head">
          <span class="np-title">{{ lang.t('notifications') }}</span>
          <button class="np-mark-all" *ngIf="unreadCount > 0" (click)="markAllRead()">{{ lang.t('markAllRead') }}</button>
        </div>
        <div class="np-list">
          <div class="np-loading" *ngIf="panelLoading"><span class="sk"></span><span class="sk"></span><span class="sk"></span></div>
          <div class="np-item" *ngFor="let n of panelNotifs" [class.unread]="!n.read" (click)="openNotif(n)">
            <span class="np-dot" *ngIf="!n.read"></span>
            <div class="np-body">
              <p class="np-item-title">{{ n.title }}</p>
              <p class="np-item-msg">{{ n.message }}</p>
              <span class="np-time">{{ notifTime(n.createdAt) }}</span>
            </div>
            <svg *ngIf="n.link" class="np-arrow" width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M8.59 16.58L13.17 12 8.59 7.41 10 6l6 6-6 6z"/></svg>
          </div>
          <div class="np-empty" *ngIf="!panelLoading && !panelNotifs.length">{{ lang.t('allCaughtUp') }}</div>
        </div>
        <a class="np-footer" routerLink="/notifications" (click)="panelOpen=false">{{ lang.t('viewAllAlerts') }}</a>
      </div>
      <main><router-outlet></router-outlet></main>
      <footer><span>LifeLink Blood Emergency</span><span>{{ lang.t('footerTag') }}</span><a routerLink="/offline">{{ lang.t('offlinePlan') }}</a></footer>
    </div>
  `,
  styles: [`
    :host{display:block}.app{min-height:100vh}
    /* ── Ayat banner ────────────────────────────────────────────── */
    .ayat-banner{
      display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:6px 12px;
      padding:6px clamp(14px,3vw,40px);
      background:linear-gradient(90deg,#0f172a 0%,#1e293b 50%,#0f172a 100%);
      border-bottom:1px solid rgba(225,29,72,.35);
      text-align:center;
    }
    .ayat-arabic{
      font-family:'Amiri','Scheherazade New','Noto Naskh Arabic',serif;
      font-size:clamp(13px,1.5vw,15px);font-weight:700;
      color:#fb7185;letter-spacing:.02em;direction:rtl;unicode-bidi:embed;
      line-height:1.5;
    }
    .ayat-sep{color:#64748b;font-size:11px;flex-shrink:0}
    .ayat-urdu{
      font-family:'Noto Nastaliq Urdu','Jameel Noori Nastaleeq','DM Sans',sans-serif;
      font-size:clamp(11px,1.2vw,12.5px);font-weight:500;
      color:#e2e8f0;direction:rtl;unicode-bidi:embed;line-height:1.6;
    }
    .ayat-ref{
      font:600 9.5px 'DM Mono';color:#fda4af;letter-spacing:.04em;
      background:rgba(225,29,72,.16);border:1px solid rgba(251,113,133,.28);
      border-radius:999px;padding:2px 8px;white-space:nowrap;flex-shrink:0;
    }
    @media(max-width:640px){
      .ayat-sep{display:none}
      .ayat-banner{gap:6px 10px;padding:8px 14px}
      .ayat-arabic{font-size:13px}
      .ayat-urdu{font-size:11px}
    }
    main{max-width:1240px;margin:0 auto;padding:clamp(38px,6vw,84px) clamp(18px,4vw,42px)}
    footer{display:flex;justify-content:space-between;gap:20px;padding:28px clamp(18px,4vw,64px);border-top:1px solid #e4dfd3;color:#8991a0;font-size:12px}
    footer a{color:#c91544;font-weight:700}
    .auth-controls{display:inline-flex;align-items:center;min-height:38px}
    .auth-controls .signin:hover{border-color:#c91544!important;color:#c91544!important;background:#fff!important}
    .account-menu-wrap{position:relative}
    .account-trigger{display:flex;align-items:center;gap:9px;min-width:0;padding:5px 9px 5px 5px;border:1px solid #ded8ca;border-radius:14px;background:#fff;color:#14213d;cursor:pointer;box-shadow:0 3px 12px rgba(20,33,61,.06);transition:.18s ease}
    .account-trigger:hover,.account-trigger[aria-expanded="true"]{border-color:#c9154460;box-shadow:0 7px 22px rgba(20,33,61,.11);transform:translateY(-1px)}
    .account-avatar{display:grid;place-items:center;width:32px;height:32px;flex:0 0 32px;border-radius:10px;overflow:hidden;background:linear-gradient(145deg,#c91544,#8f1234);color:#fff;font:700 13px 'Space Grotesk';box-shadow:0 3px 10px rgba(201,21,68,.22)}
    .account-avatar.large{width:42px;height:42px;flex-basis:42px;border-radius:13px;font-size:17px}
    .account-avatar img{width:100%;height:100%;object-fit:cover}
    .account-trigger-copy{display:grid;min-width:0;text-align:left;line-height:1.1}
    .account-trigger-copy strong{max-width:105px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:700 12px 'Space Grotesk'}
    .account-trigger-copy small{max-width:105px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:4px;color:#8991a0;font-size:9px}
    .account-chevron{flex:none;color:#8790a0;transition:transform .18s ease}
    .account-chevron.open{transform:rotate(180deg)}
    .account-dropdown{position:absolute;z-index:50;right:0;top:calc(100% + 10px);width:265px;padding:10px;border:1px solid #e5dfd5;border-radius:18px;background:rgba(255,255,255,.98);box-shadow:0 22px 60px rgba(20,33,61,.18),0 3px 10px rgba(20,33,61,.06);backdrop-filter:blur(18px);animation:accountDrop .16s ease-out}
    @keyframes accountDrop{from{opacity:0;transform:translateY(-7px) scale(.98)}to{opacity:1;transform:none}}
    .account-dropdown-head{display:flex;align-items:center;gap:11px;padding:8px 8px 12px;border-bottom:1px solid #eee9e1}
    .account-dropdown-head>span:last-child{display:grid;min-width:0}
    .account-dropdown-head strong,.account-dropdown-head small{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .account-dropdown-head strong{color:#14213d;font:700 13px 'Space Grotesk'}
    .account-dropdown-head small{margin-top:4px;color:#8991a0;font-size:10px}
    .account-links{display:grid;gap:3px;padding:7px 0}
    .account-links a,.account-signout{display:flex;align-items:center;gap:10px;width:100%;padding:10px;border:0;border-radius:10px;background:transparent;color:#32405a;text-decoration:none;font:600 12px 'DM Sans';cursor:pointer;text-align:left;transition:.15s ease}
    .account-links a:hover{background:#f4f1ea;color:#c91544;transform:translateX(2px)}
    .account-links svg,.account-signout svg{width:17px;height:17px;flex:none}
    .account-signout{border-top:1px solid #eee9e1;border-radius:0 0 10px 10px;color:#a11b3e}
    .account-signout:hover{background:#c915440b;color:#c91544}
    .topbar{height:64px;display:flex;align-items:center;gap:10px;padding:0 clamp(16px,3vw,44px);border-bottom:1px solid #e2e8f0;background:rgba(255,255,255,.92);backdrop-filter:blur(16px);position:sticky;top:0;z-index:200;box-shadow:0 1px 2px rgba(15,23,42,.03)}
    .brand{display:flex;align-items:center;gap:10px;flex-shrink:0;text-decoration:none}
    .brand-mark{display:grid;place-items:center;width:36px;height:36px;border-radius:11px;background:linear-gradient(135deg,#0f172a,#1e293b);box-shadow:0 4px 12px rgba(15,23,42,.15);flex-shrink:0}
    .brand strong{display:block;font:700 16px 'Space Grotesk';letter-spacing:-.04em;color:#0f172a}
    .brand small{display:block;margin-top:1px;color:#64748b;font:600 9px 'DM Mono';letter-spacing:.09em;text-transform:uppercase}
    .desktop-nav{display:flex;align-items:center;gap:3px;flex:1;justify-content:center;flex-wrap:nowrap;white-space:nowrap;overflow:hidden}
    .desktop-nav a{padding:7px 11px;border-radius:999px;color:#475569;font:600 12.5px 'DM Sans';white-space:nowrap;flex-shrink:0;transition:background .15s,color .15s}
    .desktop-nav a:hover{background:#f1f5f9;color:#0f172a}
    .desktop-nav a.active{background:#fff1f2;color:#e11d48;font-weight:700}
    .top-actions{display:flex;align-items:center;gap:8px;flex-shrink:0;margin-left:auto}
    .top-actions select{border:1px solid #e2e8f0;border-radius:10px;background:#ffffff;padding:7px 9px;color:#0f172a;font-size:12px;font-weight:500;max-width:96px;box-shadow:0 1px 2px rgba(15,23,42,.03)}
    .status-chip{display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border-radius:999px;background:#ecfdf5;border:1px solid #d1fae5;color:#047857;font:600 10.5px 'DM Mono';white-space:nowrap}
    .status-chip.offline{background:#fff1f2;border-color:#ffe4e6;color:#be123c}
    .status-dot{width:6px;height:6px;border-radius:50%;background:#10b981;flex-shrink:0}
    .offline .status-dot{background:#e11d48}
    .bell-btn{display:grid;place-items:center;width:36px;height:36px;border:1px solid #e2e8f0;border-radius:10px;background:#ffffff;cursor:pointer;position:relative;transition:background .15s,border-color .15s;padding:0;flex-shrink:0;box-shadow:0 1px 2px rgba(15,23,42,.03)}
    .bell-btn:hover{background:#f8fafc;border-color:#cbd5e1}
    .bell-btn.has-unread{background:#fff1f2;border-color:#fecdd3}
    .bell-btn.has-unread .bell-svg{animation:bell-ring 2s ease-in-out infinite;transform-origin:50% 10%}
    .bell-svg{color:#69748a;transition:color .15s}.bell-btn.has-unread .bell-svg{color:#c91544}
    .bell-badge{position:absolute;top:-6px;right:-6px;min-width:16px;height:16px;background:#c91544;color:#fff;font:700 9px/16px 'DM Mono';border-radius:99px;text-align:center;padding:0 3px;border:2px solid #f7f4ec;white-space:nowrap;box-sizing:border-box}
    .hamburger{display:none;flex-direction:column;justify-content:center;gap:5px;width:38px;height:38px;padding:8px;border:1px solid #e4dfd3;border-radius:10px;background:#fbfaf6;cursor:pointer;flex-shrink:0;transition:background .15s}
    .hamburger:hover{background:#ece8df}
    .hamburger span{display:block;height:2px;border-radius:2px;background:#14213d;transition:transform .22s cubic-bezier(.16,1,.3,1),opacity .15s ease}
    .hamburger.open span:nth-child(1){transform:translateY(7px) rotate(45deg)}
    .hamburger.open span:nth-child(2){opacity:0;transform:scaleX(0)}
    .hamburger.open span:nth-child(3){transform:translateY(-7px) rotate(-45deg)}
    .mobile-menu{display:none;position:fixed;inset:64px 0 0 0;background:rgba(20,33,61,.38);backdrop-filter:blur(4px);z-index:199;opacity:0;pointer-events:none;transition:opacity .22s ease}
    .mobile-menu.open{opacity:1;pointer-events:all}
    .mobile-menu nav{position:absolute;top:0;left:0;right:0;background:#fff;border-bottom:1px solid #e4dfd3;padding:10px 16px 18px;display:flex;flex-direction:column;gap:2px;transform:translateY(-16px);transition:transform .28s cubic-bezier(.16,1,.3,1);box-shadow:0 16px 40px rgba(20,33,61,.12)}
    .mobile-menu.open nav{transform:translateY(0)}
    .mobile-menu nav a{display:block;padding:13px 14px;border-radius:11px;color:#14213d;font:700 14px 'DM Sans';transition:background .14s,color .14s}
    .mobile-menu nav a:hover,.mobile-menu nav a.active{background:#f3ede3;color:#c91544}
    .notif-panel{position:fixed;top:70px;right:16px;width:340px;background:#fff;border:1px solid #e4dfd3;border-radius:18px;box-shadow:0 12px 40px rgba(20,33,61,.15),0 2px 8px rgba(20,33,61,.07);z-index:9999;overflow:hidden;animation:np-in .18s ease}
    @keyframes np-in{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}
    .np-head{display:flex;justify-content:space-between;align-items:center;padding:14px 16px 10px;border-bottom:1px solid #ede9e0}
    .np-title{font:700 13px 'Space Grotesk';color:#14213d;letter-spacing:-.02em}
    .np-mark-all{border:0;background:none;color:#c91544;font:600 11px 'DM Sans';cursor:pointer;padding:0}
    .np-mark-all:hover{text-decoration:underline}
    .np-list{max-height:340px;overflow-y:auto}
    .np-item{display:flex;align-items:flex-start;gap:10px;padding:12px 16px;border-bottom:1px solid #f2ede5;cursor:pointer;transition:background .12s;position:relative}
    .np-item:last-child{border-bottom:0}
    .np-item:hover{background:#fbfaf6}
    .np-item.unread{background:#c9154406}
    .np-item.unread:hover{background:#c9154410}
    .np-dot{width:7px;height:7px;border-radius:50%;background:#c91544;flex-shrink:0;margin-top:5px}
    .np-body{flex:1;min-width:0}
    .np-item-title{margin:0 0 3px;font:600 12px 'Space Grotesk';color:#14213d;line-height:1.3}
    .np-item-msg{margin:0 0 5px;font-size:11px;color:#778195;line-height:1.5;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
    .np-time{font:500 10px 'DM Mono';color:#b0b8c5}
    .np-arrow{color:#c4bfb5;flex-shrink:0;margin-top:4px}
    .np-loading{padding:18px 16px;display:grid;gap:8px}.sk{display:block;height:10px;border-radius:5px;background:#ece8df;animation:sk 1.4s ease-in-out infinite}.sk:nth-child(2){width:70%}.sk:nth-child(3){width:50%}
    .np-empty{padding:24px 16px;text-align:center;font-size:12px;color:#9ca3af}
    .np-footer{display:block;padding:11px 16px;text-align:center;font:700 11px 'DM Mono';color:#c91544;border-top:1px solid #ede9e0;text-decoration:none;letter-spacing:.03em}
    .np-footer:hover{background:#fbfaf6}
    @keyframes bell-ring{0%,55%,100%{transform:rotate(0deg)}5%{transform:rotate(18deg)}10%{transform:rotate(-16deg)}15%{transform:rotate(14deg)}20%{transform:rotate(-10deg)}25%{transform:rotate(6deg)}30%{transform:rotate(-3deg)}35%{transform:rotate(0deg)}}
    @keyframes sk{50%{opacity:.4}}
    @media(max-width:860px){.desktop-nav{display:none}.hamburger{display:flex}.mobile-menu{display:block}.brand small{display:none}.status-chip{display:none}.top-actions select{max-width:80px;font-size:11px;padding:6px 5px}}
    @media(max-width:480px){.topbar{padding:0 12px}.top-actions{gap:5px}.account-trigger-copy{display:none}.account-trigger{padding:4px}.account-chevron{display:none}.account-dropdown{position:fixed;top:74px;right:12px;left:12px;width:auto}footer{flex-direction:column;gap:8px}}
  `],
})
export class AppComponent implements OnInit, AfterViewInit, OnDestroy {
  public lang = inject(LanguageService);

  public offline = inject(OfflineService);

  private http = inject(HttpClient);

  private router = inject(Router);

  public googleAuth = inject(GoogleAuthService);

  private ngZone = inject(NgZone);

  private notifTimer?: number;

  unreadCount = 0;

  panelOpen = false;

  menuOpen = false;

  accountMenuOpen = false;

  panelNotifs: any[] = [];

  panelLoading = false;

  private emailSynced = false;

  constructor() {
    effect(() => {
      if (authState.signedIn()) {
        this.fetchUnreadCount();
        if (!this.notifTimer) {
          this.notifTimer = window.setInterval(() => this.fetchUnreadCount(), 30_000);
        }
        // Sync donor email once per session so ticket email notifications reach them
        if (!this.emailSynced) {
          this.emailSynced = true;
          const email = authState.user()?.email ?? '';
          this.http.post('/api/user/sync-email', { email }).subscribe({ error: () => {} });
        }
      } else {
        if (this.notifTimer) { window.clearInterval(this.notifTimer); this.notifTimer = undefined; }
        this.unreadCount = 0; this.panelOpen = false; this.emailSynced = false;
      }
    });
  }

  @HostListener('document:click')
  closePanel() { this.panelOpen = false; this.menuOpen = false; this.accountMenuOpen = false; }

  toggleMenu(event: Event) { event.stopPropagation(); this.menuOpen = !this.menuOpen; this.panelOpen = false; this.accountMenuOpen = false; }

  toggleAccountMenu(event: Event) {
    event.stopPropagation();
    this.accountMenuOpen = !this.accountMenuOpen;
    this.panelOpen = false;
    this.menuOpen = false;
  }

  togglePanel(event: Event) {
    event.stopPropagation();
    this.panelOpen = !this.panelOpen;
    if (this.panelOpen) this.loadPanel();
  }

  private loadPanel() {
    this.panelLoading = true;
    this.http.get<any[]>('/api/notifications').subscribe({
      next: list => {
        this.panelNotifs = (list ?? []).slice(0, 25);
        this.unreadCount = this.panelNotifs.filter(n => !n.read).length;
        this.panelLoading = false;
      },
      error: () => { this.panelLoading = false; },
    });
  }

  openNotif(n: any) {
    if (!n.read) {
      this.http.patch(`/api/notifications/${n.id}/read`, {}).subscribe({ next: () => { n.read = true; this.unreadCount = Math.max(0, this.unreadCount - 1); } });
    }
    this.panelOpen = false;
    if (n.link) this.router.navigate([n.link]);
  }

  markAllRead() {
    this.panelNotifs.filter(n => !n.read).forEach(n => {
      this.http.patch(`/api/notifications/${n.id}/read`, {}).subscribe({ next: () => { n.read = true; } });
    });
    this.unreadCount = 0;
  }

  notifTime(t: string): string {
    const d = new Date(t), now = Date.now(), diff = now - d.getTime();
    if (diff < 60_000) return 'just now';
    if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
    if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
    if (diff < 604_800_000) return `${Math.floor(diff / 86_400_000)}d ago`;
    return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
  }

  private fetchUnreadCount() {
    this.http.get<any[]>('/api/notifications').subscribe({
      next: list => { this.unreadCount = (list ?? []).filter((n: any) => !n.read).length; },
      error: () => {},
    });
  }

  authLoaded() { return authState.loaded(); }

  authSignedIn() { return authState.signedIn(); }

  isAdmin() { return isAdmin(); }

  displayName() { return getDisplayName(authState.user()); }

  authUser() { return authState.user(); }

  signOut() { this.accountMenuOpen = false; this.googleAuth.signOut(); }

  ngOnInit() {
    this.googleAuth.init();
  }

  private revealObserver?: IntersectionObserver;

  private routerSub?: any;

  ngAfterViewInit() {
    this.setupRevealObserver();
    this.setupRouterTransitions();
  }

  private setupRevealObserver() {
    this.revealObserver?.disconnect();
    this.revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          const el = e.target as HTMLElement;
          el.classList.add('ll-visible');
          this.revealObserver?.unobserve(el);
          // Clear the stagger delay after the reveal animation finishes so
          // hover transitions (border-color, box-shadow, transform) are instant.
          const delayMs = parseFloat(el.style.transitionDelay) || 0;
          setTimeout(() => { el.style.transitionDelay = ''; }, delayMs + 620);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    this.observeRevealTargets();
  }

  private observeRevealTargets() {
    const main = document.querySelector('main');
    if (!main) return;
    // Auto-tag structural elements for scroll reveal.
    // List-item card selectors are intentionally excluded — individual list rows
    // should not stagger in because it looks janky and leaves a residual
    // transitionDelay that delays/glitches their hover effects (e.g. border-color).
    const listCardExclusions = [
      'donor-card', 'donor-match-card', 'hospital-card', 'ticket-item', 'ticket-card',
      'alert-card', 'cache-card', 'donate-card', 'inbox-card', 'medicine-card',
      'member-card', 'notification-card', 'pr-card', 'req-card', 'request-card', 'room-card',
    ].map(c => `:not(.${c})`).join('');
    const selectors = [
      `section${listCardExclusions}`, `article${listCardExclusions}`, '.hero', '.feature-grid > *',
      '.care-grid > *', '.stat-card',
      '.callout', '.dash-section',
      'h2:not(.ll-reveal)', 'h3:not(.ll-reveal)',
    ];
    selectors.forEach(sel => {
      main.querySelectorAll<HTMLElement>(sel).forEach((el, i) => {
        if (!el.classList.contains('ll-reveal') &&
            !el.classList.contains('ll-reveal-left') &&
            !el.classList.contains('ll-reveal-right')) {
          el.classList.add('ll-reveal');
          // Stagger siblings with a tighter cap so delays stay short
          const delay = Math.min(i * 50, 300);
          el.style.transitionDelay = delay + 'ms';
          this.revealObserver?.observe(el);
        }
      });
    });
    // Immediately reveal elements already in viewport
    setTimeout(() => {
      main.querySelectorAll('.ll-reveal:not(.ll-visible)').forEach(el => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight) {
          el.classList.add('ll-visible');
        }
      });
    }, 60);
  }

  private setupRouterTransitions() {
    this.routerSub = this.router.events.subscribe(event => {
      const main = document.querySelector('main');
      if (!main) return;
      const { NavigationStart, NavigationEnd } = (window as any).__NG_ROUTER_EVENTS__ ?? {};
      // Use string check for compatibility
      const name = (event as any).constructor?.name ?? '';
      if (name === 'NavigationStart') {
        main.classList.add('page-leaving');
        main.classList.remove('page-entering');
      } else if (name === 'NavigationEnd') {
        main.classList.remove('page-leaving');
        main.classList.add('page-entering');
        // Re-run reveal observer on new page content
        setTimeout(() => {
          main.classList.remove('page-entering');
          this.observeRevealTargets();
        }, 500);
      }
    });
  }

  ngOnDestroy() {
    if (this.notifTimer) window.clearInterval(this.notifTimer);
    this.revealObserver?.disconnect();
    this.routerSub?.unsubscribe();
  }
}
@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <!-- ══ HERO — light, clean, structured ══════════════════════════════ -->
    <div class="hero-wrap">
      <section class="hero">

        <!-- LEFT: copy -->
        <div class="hero-copy">
          <div class="eyebrow-pill">
            <span class="pulse-dot"></span>
            {{ lang.t('heroPill') }}
          </div>
          <h1>{{ lang.t('heroH1a') }}<br>{{ lang.t('heroH1b') }}</h1>
          <p class="lead">{{ lang.t('heroLead') }}</p>
          <div class="actions">
            <a class="btn-primary" routerLink="/donors">{{ lang.t('browseDonors') }} <span>→</span></a>
            <a class="btn-outline" routerLink="/request-blood">{{ lang.t('request') }}</a>
          </div>
          <div class="trust-row">
            <span class="trust-dot"></span>
            {{ lang.t('heroTrust') }}
          </div>
        </div>

        <!-- RIGHT: blood bag illustration + stats -->
        <div class="hero-visual">

          <!-- Blood bag SVG illustration -->
          <div class="blood-bag-wrap" aria-hidden="true">
            <svg class="blood-bag-svg" viewBox="0 0 220 310" fill="none" xmlns="http://www.w3.org/2000/svg">
              <!-- bag body shadow -->
              <ellipse cx="110" cy="295" rx="70" ry="10" fill="rgba(201,21,68,.10)"/>
              <!-- bag body -->
              <rect x="30" y="80" width="160" height="195" rx="30" fill="#fff" stroke="#e4d0d5" stroke-width="2"/>
              <!-- blood fill inside bag -->
              <clipPath id="bag-clip">
                <rect x="31" y="81" width="158" height="193" rx="29"/>
              </clipPath>
              <g clip-path="url(#bag-clip)">
                <!-- blood level — 70% full -->
                <rect x="31" y="138" width="158" height="136" fill="#c91544" opacity=".92"/>
                <!-- blood shimmer highlight -->
                <ellipse cx="80" cy="145" rx="30" ry="6" fill="rgba(255,255,255,.18)"/>
                <!-- wave on surface -->
                <path d="M31 138 Q60 130 90 138 Q120 146 150 138 Q175 130 189 138 L189 148 Q165 140 150 148 Q120 156 90 148 Q60 140 31 148Z" fill="rgba(255,255,255,.12)"/>
                <!-- blood group label -->
                <rect x="70" y="180" width="80" height="38" rx="8" fill="rgba(0,0,0,.18)"/>
                <text x="110" y="205" text-anchor="middle" fill="#fff" font-family="DM Mono,monospace" font-size="18" font-weight="700" letter-spacing="2">O+</text>
              </g>
              <!-- bag outline on top -->
              <rect x="30" y="80" width="160" height="195" rx="30" fill="none" stroke="#e4d0d5" stroke-width="2"/>
              <!-- red cross badge -->
              <circle cx="110" cy="80" r="22" fill="#c91544"/>
              <rect x="106" y="68" width="8" height="24" rx="3" fill="#fff"/>
              <rect x="98" y="76" width="24" height="8" rx="3" fill="#fff"/>
              <!-- bag neck + tube -->
              <rect x="98" y="28" width="24" height="54" rx="8" fill="#f5e8ea" stroke="#e4d0d5" stroke-width="1.5"/>
              <!-- hanger hole -->
              <circle cx="110" cy="18" r="11" fill="none" stroke="#c8b5b9" stroke-width="2.5"/>
              <circle cx="110" cy="18" r="5" fill="white"/>
              <!-- drip tube -->
              <path d="M110 275 Q110 290 130 295 Q145 298 150 285" stroke="#e4d0d5" stroke-width="2" fill="none" stroke-linecap="round"/>
              <!-- drip drop at tube end -->
              <ellipse cx="152" cy="288" rx="5" ry="7" fill="#c91544" opacity=".75"/>
              <!-- tube clamp -->
              <rect x="124" y="278" width="12" height="6" rx="3" fill="#c8b5b9"/>
              <!-- label strip -->
              <rect x="50" y="148" width="120" height="28" rx="6" fill="rgba(255,255,255,.55)" stroke="rgba(201,21,68,.18)" stroke-width="1"/>
              <text x="110" y="165" text-anchor="middle" fill="#c91544" font-family="DM Mono,monospace" font-size="9" font-weight="600" letter-spacing="1.5">LIFELINK BLOOD BANK</text>
            </svg>

            <!-- Floating animated drops around bag -->
            <span class="float-drop fd1"></span>
            <span class="float-drop fd2"></span>
            <span class="float-drop fd3"></span>
          </div>

          <!-- Stats card -->
          <div class="stats-card">
            <div class="sc-row">
              <div class="sc-cell">
                <span class="sc-icon blood">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 2C8 8 4 13 4 17a8 8 0 0 0 16 0C20 13 16 8 12 2z" fill="#c91544"/></svg>
                </span>
                <b>4.8k</b><small>{{ lang.t('donorsCount') }}</small>
              </div>
              <div class="sc-cell">
                <span class="sc-icon loc">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" fill="#d6bd7d"/><circle cx="12" cy="9" r="2.5" fill="#fff"/></svg>
                </span>
                <b>18</b><small>{{ lang.t('citiesCount') }}</small>
              </div>
              <div class="sc-cell">
                <span class="sc-icon teal">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" fill="#13a88a" opacity=".2"/><path d="M8 12l3 3 5-6" stroke="#13a88a" stroke-width="2" stroke-linecap="round"/></svg>
                </span>
                <b>24/7</b><small>{{ lang.t('responseCount') }}</small>
              </div>
              <div class="sc-cell">
                <span class="sc-icon shield">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z" fill="#6c8aad" opacity=".35"/><path d="M9 12l2 2 4-4" stroke="#6c8aad" stroke-width="2" stroke-linecap="round"/></svg>
                </span>
                <b>100%</b><small>{{ lang.t('privateCount') }}</small>
              </div>
            </div>
            <div class="sc-live">
              <span class="live-dot"></span>
              <span>{{ lang.t('networkLive') }}</span>
              <span class="sc-uptime">{{ lang.t('networkUptime') }}</span>
            </div>
          </div>
        </div>

      </section>
    </div>

    <!-- ══ BELOW HERO ════════════════════════════════════════════════════ -->
    <div class="below-hero">
      <section class="feature-grid">
        <article><span class="icon">01</span><div><h3>{{ lang.t('f1Title') }}</h3><p>{{ lang.t('f1Body') }}</p></div></article>
        <article><span class="icon teal">02</span><div><h3>{{ lang.t('f2Title') }}</h3><p>{{ lang.t('f2Body') }}</p></div></article>
        <article><span class="icon gold">03</span><div><h3>{{ lang.t('f3Title') }}</h3><p>{{ lang.t('privacy') }}</p></div></article>
      </section>
      <section class="care-grid">
        <a class="care-card care-red" routerLink="/hospitals"><span class="eyebrow-light">{{ lang.t('card1Label') }}</span><h2>{{ lang.t('card1Title') }}</h2><p>{{ lang.t('card1Body') }}</p><span class="card-link">{{ lang.t('card1Link') }}</span></a>
        <a class="care-card care-teal" routerLink="/elder-care"><span class="eyebrow-light">{{ lang.t('card2Label') }}</span><h2>{{ lang.t('card2Title') }}</h2><p>{{ lang.t('card2Body') }}</p><span class="card-link">{{ lang.t('card2Link') }}</span></a>
        <a class="care-card care-ink" routerLink="/family"><span class="eyebrow-light">{{ lang.t('card3Label') }}</span><h2>{{ lang.t('card3Title') }}</h2><p>{{ lang.t('card3Body') }}</p><span class="card-link">{{ lang.t('card3Link') }}</span></a>
      </section>
      <section class="callout"><div><p class="callout-eyebrow">{{ lang.t('offlineReady') }}</p><h2>{{ lang.t('offlineTitle') }}</h2><p>{{ lang.t('offlineBody') }}</p></div><a class="button dark" routerLink="/offline">{{ lang.t('viewOffline') }}</a></section>
    </div>
  `,
  styles: [`
    :host { display: block; }

    /* ══ HERO WRAP — light cream, full bleed ══════════════════════════ */
    .hero-wrap {
      background: #fff8f5;
      background-image:
        radial-gradient(ellipse 55% 60% at 80% 50%, rgba(201,21,68,.07) 0%, transparent 65%),
        radial-gradient(ellipse 40% 40% at 15% 30%, rgba(201,21,68,.04) 0%, transparent 60%);
      padding: clamp(56px,7vw,96px) clamp(24px,4vw,72px) clamp(64px,8vw,108px);
      margin-top: calc(-1 * clamp(38px,6vw,84px));
      margin-left: calc(-1 * clamp(18px,4vw,42px));
      margin-right: calc(-1 * clamp(18px,4vw,42px));
      margin-bottom: 0;
      border-bottom: 1px solid #f0e8e0;
    }

    /* ══ HERO GRID ════════════════════════════════════════════════════ */
    .hero {
      display: grid;
      grid-template-columns: 1.1fr 0.9fr;
      gap: clamp(40px,7vw,100px);
      align-items: center;
      max-width: 1100px;
      margin: 0 auto;
    }

    /* ══ LEFT COPY ════════════════════════════════════════════════════ */
    .eyebrow-pill {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 6px 14px 6px 10px;
      background: rgba(201,21,68,.08);
      border: 1px solid rgba(201,21,68,.18);
      border-radius: 999px;
      color: #b01238;
      font: 600 11px 'DM Mono';
      letter-spacing: .07em;
      text-transform: uppercase;
      margin-bottom: 24px;
    }
    .pulse-dot {
      width: 7px; height: 7px;
      border-radius: 50%;
      background: #c91544;
      flex-shrink: 0;
      animation: pulse-live 2s ease-in-out infinite;
    }
    @keyframes pulse-live {
      0%,100% { box-shadow: 0 0 0 0 rgba(201,21,68,.5); }
      50%      { box-shadow: 0 0 0 5px rgba(201,21,68,.0); }
    }

    .hero-copy h1 {
      margin: 0 0 20px;
      font: 800 clamp(48px,6.5vw,82px)/.93 'Space Grotesk';
      letter-spacing: -.065em;
      color: #14213d;
    }
    .lead {
      margin: 0 0 34px;
      color: #5d6d84;
      font-size: 16px;
      line-height: 1.75;
      max-width: 460px;
    }

    /* Buttons */
    .actions { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 32px; }
    .btn-primary {
      display: inline-flex; align-items: center; gap: 9px;
      padding: 14px 24px; border-radius: 13px;
      background: #c91544; color: #fff;
      font: 700 13px 'DM Sans';
      box-shadow: 0 8px 24px rgba(201,21,68,.32);
      transition: transform .18s ease, box-shadow .18s ease;
      text-decoration: none;
    }
    .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 14px 32px rgba(201,21,68,.42); }
    .btn-outline {
      display: inline-flex; align-items: center; gap: 9px;
      padding: 14px 24px; border-radius: 13px;
      background: #fff; color: #14213d;
      font: 700 13px 'DM Sans';
      border: 1.5px solid #d6cfc4;
      transition: transform .18s ease, border-color .18s ease;
      text-decoration: none;
    }
    .btn-outline:hover { transform: translateY(-2px); border-color: #c91544; color: #c91544; }

    .trust-row {
      display: flex; align-items: center; gap: 10px;
      color: #8991a0; font: 500 12px 'DM Mono';
    }
    .trust-row strong { color: #14213d; }
    .trust-dot {
      width: 7px; height: 7px; border-radius: 50%;
      background: #13a88a;
      box-shadow: 0 0 0 4px rgba(19,168,138,.18);
      flex-shrink: 0;
    }

    /* ══ RIGHT VISUAL ═════════════════════════════════════════════════ */
    .hero-visual {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 24px;
      position: relative;
    }

    /* Blood bag illustration */
    .blood-bag-wrap {
      position: relative;
      width: 220px;
      filter: drop-shadow(0 20px 40px rgba(201,21,68,.22)) drop-shadow(0 4px 10px rgba(0,0,0,.08));
      animation: bag-float 5s ease-in-out infinite;
    }
    @keyframes bag-float {
      0%,100% { transform: translateY(0px); }
      50%      { transform: translateY(-10px); }
    }
    .blood-bag-svg { width: 100%; height: auto; display: block; }

    /* Floating accent drops */
    .float-drop {
      position: absolute;
      border-radius: 50% 50% 55% 55% / 40% 40% 60% 60%;
      background: #c91544;
      opacity: .55;
    }
    .fd1 { width:12px;height:16px; top:15%; right:-22px; animation:fdrift 4.2s ease-in-out infinite; }
    .fd2 { width:8px; height:11px; top:55%; left:-18px; animation:fdrift 3.7s ease-in-out infinite .9s; opacity:.35; }
    .fd3 { width:10px;height:14px; bottom:18%; right:-14px; animation:fdrift 5s ease-in-out infinite 1.8s; opacity:.45; }
    @keyframes fdrift {
      0%,100% { transform: translateY(0) scale(1); }
      50%      { transform: translateY(-8px) scale(1.08); }
    }

    /* Stats card */
    .stats-card {
      width: 100%;
      max-width: 360px;
      background: #fff;
      border: 1px solid #ede9e0;
      border-radius: 20px;
      padding: 18px 20px 14px;
      box-shadow: 0 8px 32px rgba(20,33,61,.07), 0 2px 6px rgba(20,33,61,.04);
    }
    .sc-row {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr 1fr;
      gap: 8px;
      margin-bottom: 14px;
    }
    .sc-cell {
      display: flex; flex-direction: column; align-items: center; gap: 4px;
      padding: 10px 6px;
      background: #faf8f5;
      border: 1px solid #f0ebe2;
      border-radius: 12px;
      text-align: center;
    }
    .sc-icon {
      display: grid; place-items: center;
      width: 30px; height: 30px; border-radius: 8px;
      flex-shrink: 0;
    }
    .sc-icon.blood { background: rgba(201,21,68,.1); }
    .sc-icon.loc   { background: rgba(214,189,125,.15); }
    .sc-icon.teal  { background: rgba(19,168,138,.1); }
    .sc-icon.shield{ background: rgba(108,138,173,.1); }
    .sc-cell b { font: 700 15px 'DM Mono'; color: #14213d; letter-spacing: -.03em; }
    .sc-cell small { font-size: 10px; color: #8991a0; }

    .sc-live {
      display: flex; align-items: center; gap: 8px;
      padding-top: 12px;
      border-top: 1px solid #f0ebe2;
      font: 500 11px 'DM Mono'; color: #8991a0;
    }
    .live-dot {
      width: 8px; height: 8px; border-radius: 50%; background: #13a88a; flex-shrink: 0;
      animation: pulse-live 2s ease-in-out infinite;
    }
    .sc-uptime { margin-left: auto; font-size: 10px; color: #b0b8c5; }

    /* ══ BELOW HERO — light sections ══════════════════════════════════ */
    .below-hero {
      padding: clamp(56px,7vw,96px) clamp(18px,4vw,64px) clamp(40px,5vw,64px);
      max-width: 1240px;
      margin: 0 auto;
    }
    .feature-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:14px; margin-bottom:48px; }
    .feature-grid article { display:flex; gap:14px; padding:22px; border:1px solid #e4dfd3; border-radius:18px; background:#fbfaf6; transition:transform .2s ease,box-shadow .2s ease; }
    .feature-grid article:hover { transform:translateY(-3px); box-shadow:0 12px 32px rgba(20,33,61,.07); }
    .icon { display:grid; place-items:center; flex:0 0 34px; height:34px; border-radius:10px; background:#c9154416; color:#c91544; font:500 11px 'DM Mono'; }
    .icon.teal { background:#13a88a18; color:#07836b; }
    .icon.gold  { background:#efa90022; color:#a56e00; }
    .feature-grid h3 { margin:0; font-size:14px; color:#14213d; }
    .feature-grid p  { margin:6px 0 0; color:#7b8494; font-size:12px; line-height:1.55; }
    .care-grid { display:grid; grid-template-columns:1fr 1fr 1fr; gap:14px; margin-bottom:56px; }
    .care-card { min-height:255px; padding:28px; border-radius:22px; display:flex; flex-direction:column; align-items:flex-start; text-decoration:none; transition:transform .22s cubic-bezier(.16,1,.3,1),box-shadow .22s ease; }
    .care-card:hover { transform:translateY(-5px); box-shadow:0 20px 50px rgba(0,0,0,.12); }
    .eyebrow-light { font:500 10px 'DM Mono'; letter-spacing:.1em; text-transform:uppercase; opacity:.55; }
    .care-card h2 { margin:24px 0 10px; font:700 26px/1.05 'Space Grotesk'; letter-spacing:-.04em; }
    .care-card p { margin:0; opacity:.7; font-size:13px; line-height:1.6; }
    .card-link { margin-top:auto; padding-top:22px; font:700 12px 'DM Sans'; }
    .care-red  { background:#f3ddd9; color:#8f1e39; }
    .care-teal { background:#d9ebe3; color:#075e52; }
    .care-ink  { background:#d9dee5; color:#14213d; }
    .callout { display:flex; align-items:center; justify-content:space-between; gap:26px; padding:36px; border-radius:24px; background:#14213d; color:#f0ece4; }
    .callout-eyebrow { margin:0 0 8px; color:#d6bd7d; font:500 11px 'DM Mono'; letter-spacing:.1em; text-transform:uppercase; }
    .callout h2 { margin:0 0 8px; font:700 28px 'Space Grotesk'; letter-spacing:-.045em; }
    .callout p { margin:0; color:#6d7d94; font-size:14px; line-height:1.6; }
    .button.dark { background:#fff; color:#14213d; padding:14px 22px; border-radius:12px; font:700 13px 'DM Sans'; text-decoration:none; display:inline-block; transition:transform .15s; }
    .button.dark:hover { transform:translateY(-2px); }

    @media(max-width:860px){
      .hero { grid-template-columns:1fr; }
      .hero-copy h1 { font-size:50px; }
      .hero-visual { flex-direction:row; align-items:flex-start; flex-wrap:wrap; }
      .blood-bag-wrap { width:160px; }
      .stats-card { flex:1; min-width:220px; }
      .sc-row { grid-template-columns:1fr 1fr; }
      .feature-grid,.care-grid { grid-template-columns:1fr; }
      .callout { flex-direction:column; align-items:flex-start; }
    }
    @media(max-width:560px){
      .hero-visual { flex-direction:column; align-items:center; }
      .blood-bag-wrap { width:140px; }
      .stats-card { max-width:100%; }
    }
  `],
})
export class HomeComponent { 
  public lang = inject(LanguageService); 
  private router = inject(Router);
  constructor() {
    effect(() => {
      if (authState.loaded() && authState.signedIn()) {
        this.router.navigate(['/dashboard']);
      }
    });
  }
}


interface DashboardData {
  donor: Donor | null;
  stats: { requestsResponded: number; livesImpacted: number } | null;
  alerts: Notification[];
  upcoming: any[];
  notifications: Notification[];
  matchRooms: any[];
}

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <!-- Loading skeleton -->
    <ng-container *ngIf="!authLoaded()">
      <div class="db-skeleton">
        <div class="sk-hero"></div>
        <div class="sk-row"><span class="sk-block"></span><span class="sk-block"></span><span class="sk-block"></span><span class="sk-block"></span></div>
        <div class="sk-row"><span class="sk-card"></span><span class="sk-card"></span><span class="sk-card"></span></div>
      </div>
    </ng-container>

    <!-- Signed in -->
    <ng-container *ngIf="authLoaded() && authSignedIn()">

      <!-- ── Hero greeting bar ─────────────────────────────────────────── -->
      <div class="db-hero">
        <div class="db-hero-inner">
          <div class="db-greeting">
            <p class="db-eyebrow">
              <span class="db-live-dot"></span>LifeLink &nbsp;/&nbsp; Dashboard
            </p>
            <h1>{{ lang.t('welcomeBack') }} <span class="db-name">{{ userName }}</span>.</h1>
            <p class="db-sub">{{ lang.t('dbSub') }}</p>
          </div>
          <div class="db-quick-actions">
            <a class="dqa dqa-red" routerLink="/request-blood">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 2C8 8 4 13 4 17a8 8 0 0 0 16 0C20 13 16 8 12 2z" fill="#fff"/></svg>
              {{ lang.t('request') }}
            </a>
            <a class="dqa dqa-ghost" routerLink="/donors">{{ lang.t('browseDonorsBtn') }}</a>
            <a class="dqa dqa-ghost" routerLink="/tickets">{{ lang.t('navMessages') }}</a>
          </div>
        </div>
      </div>

      <!-- ── Loading / Error ──────────────────────────────────────────── -->
      <div *ngIf="loading" class="db-loading">
        <div class="sk-row"><span class="sk-block"></span><span class="sk-block"></span><span class="sk-block"></span><span class="sk-block"></span></div>
      </div>
      <div *ngIf="error" class="db-error">{{ error }}</div>

      <!-- ── Main layout ───────────────────────────────────────────────── -->
      <div class="db-body" *ngIf="!loading && !error && data">

        <!-- Stats row -->
        <div class="db-stats-row">
          <div class="db-stat">
            <span class="ds-icon blood">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 2C8 8 4 13 4 17a8 8 0 0 0 16 0C20 13 16 8 12 2z" fill="#c91544"/></svg>
            </span>
            <span class="ds-val">{{ data.donor?.bloodGroup || '—' }}</span>
            <span class="ds-lbl">{{ lang.t('bloodGroupLabel') }}</span>
          </div>
          <div class="db-stat-div"></div>
          <div class="db-stat">
            <span class="ds-icon teal">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" fill="#13a88a" opacity=".25"/><path d="M8 12l3 3 5-6" stroke="#13a88a" stroke-width="2.2" stroke-linecap="round"/></svg>
            </span>
            <span class="ds-val">{{ data.stats?.requestsResponded ?? 0 }}</span>
            <span class="ds-lbl">{{ lang.t('requestsRespondedLabel') }}</span>
          </div>
          <div class="db-stat-div"></div>
          <div class="db-stat">
            <span class="ds-icon gold">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="#d6bd7d"/></svg>
            </span>
            <span class="ds-val">{{ data.stats?.livesImpacted ?? 0 }}</span>
            <span class="ds-lbl">{{ lang.t('livesImpactedLabel') }}</span>
          </div>
          <div class="db-stat-div"></div>
          <div class="db-stat">
            <span class="ds-icon ink">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" fill="#6c8aad" opacity=".5"/><circle cx="12" cy="9" r="2.5" fill="#6c8aad"/></svg>
            </span>
            <span class="ds-val">{{ data.donor?.city || '—' }}</span>
            <span class="ds-lbl">{{ lang.t('cityLabel') }}</span>
          </div>
        </div>

        <!-- 3-column grid -->
        <div class="db-grid">

          <!-- Card 1: Donor Status -->
          <div class="db-card">
            <div class="dc-head">
              <div class="dc-icon-wrap dc-red">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 2C8 8 4 13 4 17a8 8 0 0 0 16 0C20 13 16 8 12 2z" fill="#c91544"/></svg>
              </div>
              <h2>{{ lang.t('donorStatusTitle') }}</h2>
            </div>

            <div *ngIf="!data.donor" class="dc-empty">
              <div class="dc-empty-icon"><svg width="30" height="30" viewBox="0 0 24 24" fill="none"><path d="M12 2C8 8 4 13 4 17a8 8 0 0 0 16 0C20 13 16 8 12 2z" stroke="#c91544" stroke-width="1.6" fill="#c9154414"/></svg></div>
              <p>{{ lang.t('notRegistered') }}</p>
              <a class="dc-action-btn dc-btn-red" routerLink="/donate-blood">{{ lang.t('registerNow') }}</a>
            </div>

            <div *ngIf="data.donor" class="dc-donor">
              <div class="dc-blood-badge">{{ data.donor.bloodGroup }}</div>
              <div class="dc-donor-info">
                <span class="dc-city">{{ data.donor.city }}</span>
                <span class="dc-status-chip" [class.active]="data.donor.availableForEmergency">
                  <span class="dc-status-dot"></span>
                  {{ data.donor.availableForEmergency ? lang.t('availableEmergency') : lang.t('onStandby') }}
                </span>
              </div>
              <a class="dc-action-btn dc-btn-outline" routerLink="/profile">{{ lang.t('manageProfile') }}</a>
            </div>
          </div>

          <!-- Card 2: Active Matches -->
          <div class="db-card">
            <div class="dc-head">
              <div class="dc-icon-wrap dc-teal">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke="#13a88a" stroke-width="2" stroke-linecap="round"/><circle cx="9" cy="7" r="4" stroke="#13a88a" stroke-width="2"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" stroke="#13a88a" stroke-width="2" stroke-linecap="round"/></svg>
              </div>
              <h2>{{ lang.t('activeMatchesTitle') }}</h2>
            </div>

            <div *ngIf="!data.matchRooms || data.matchRooms.length === 0" class="dc-empty">
              <div class="dc-empty-icon"><svg width="30" height="30" viewBox="0 0 24 24" fill="none"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke="#13a88a" stroke-width="1.6" stroke-linecap="round"/><circle cx="9" cy="7" r="4" stroke="#13a88a" stroke-width="1.6"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" stroke="#13a88a" stroke-width="1.6" stroke-linecap="round"/></svg></div>
              <p>{{ lang.t('noActiveMatches') }}</p>
              <a class="dc-action-btn dc-btn-outline" routerLink="/request-blood">{{ lang.t('createRequest') }}</a>
            </div>

            <ul class="dc-list" *ngIf="data.matchRooms && data.matchRooms.length > 0">
              <li *ngFor="let room of data.matchRooms">
                <a [routerLink]="['/match-rooms', room.id]" class="dc-list-link">
                  <span class="dc-match-dot"></span>
                  <span>{{ room.title || 'Match Room' }}</span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8.59 16.58L13.17 12 8.59 7.41 10 6l6 6-6 6z"/></svg>
                </a>
              </li>
            </ul>
          </div>

          <!-- Card 3: Recent Alerts -->
          <div class="db-card">
            <div class="dc-head">
              <div class="dc-icon-wrap dc-gold">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0" stroke="#d6a000" stroke-width="2" stroke-linecap="round"/></svg>
              </div>
              <h2>{{ lang.t('recentAlertsTitle') }}</h2>
              <a *ngIf="data.alerts && data.alerts.length > 0" class="dc-see-all" routerLink="/notifications">See all →</a>
            </div>

            <div *ngIf="!data.alerts || data.alerts.length === 0" class="dc-empty">
              <div class="dc-empty-icon"><svg width="30" height="30" viewBox="0 0 24 24" fill="none"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0" stroke="#d6a000" stroke-width="1.6" stroke-linecap="round"/></svg></div>
              <p>{{ lang.t('allCaughtUpAlerts') }}</p>
            </div>

            <ul class="dc-list dc-alert-list" *ngIf="data.alerts && data.alerts.length > 0">
              <li *ngFor="let alert of data.alerts.slice(0,4)" class="dc-alert-item">
                <span class="dc-alert-dot"></span>
                <span class="dc-alert-text">{{ alert.title }}</span>
              </li>
            </ul>
          </div>

        </div>

        <!-- Quick links row -->
        <div class="db-quick-row">
          <a class="db-quick-card" routerLink="/hospitals">
            <span class="dqc-icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M4 21V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v15" stroke="#14213d" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 21v-5h6v5M12 7v5M9.5 9.5h5" stroke="#14213d" stroke-width="1.6" stroke-linecap="round"/></svg></span>
            <strong>{{ lang.t('navHospitals') }}</strong>
            <small>{{ lang.t('hospitalsDesc') }}</small>
          </a>
          <a class="db-quick-card" routerLink="/elder-care">
            <span class="dqc-icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none"><rect x="4" y="10" width="16" height="8" rx="4" stroke="#14213d" stroke-width="1.6"/><path d="M12 10v8" stroke="#14213d" stroke-width="1.6"/></svg></span>
            <strong>{{ lang.t('navElderCare') }}</strong>
            <small>{{ lang.t('elderCareDesc') }}</small>
          </a>
          <a class="db-quick-card" routerLink="/family">
            <span class="dqc-icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none"><circle cx="8" cy="8" r="3" stroke="#14213d" stroke-width="1.6"/><circle cx="17" cy="9" r="2.4" stroke="#14213d" stroke-width="1.6"/><path d="M3 20v-1a5 5 0 0 1 5-5h0a5 5 0 0 1 5 5v1M14.5 20v-.8a4 4 0 0 1 4-4h0a4 4 0 0 1 3.5 2.1" stroke="#14213d" stroke-width="1.6" stroke-linecap="round"/></svg></span>
            <strong>{{ lang.t('navFamily') }}</strong>
            <small>{{ lang.t('familyCircleDesc') }}</small>
          </a>
          <a class="db-quick-card" routerLink="/assistant">
            <span class="dqc-icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none"><rect x="3" y="5" width="18" height="13" rx="3" stroke="#14213d" stroke-width="1.6"/><path d="M8 19l-2 3v-3M9 10h.01M15 10h.01" stroke="#14213d" stroke-width="1.6" stroke-linecap="round"/></svg></span>
            <strong>{{ lang.t('assistant') }}</strong>
            <small>{{ lang.t('healthAIDesc') }}</small>
          </a>
        </div>

      </div>
    </ng-container>

    <!-- Not signed in -->
    <ng-container *ngIf="authLoaded() && !authSignedIn()">
      <section class="access-card">
        <p class="eyebrow">LifeLink / Dashboard</p>
        <h1>{{ lang.t('signInDash') }}</h1>
        <p>{{ lang.t('signInDashBody') }}</p>
        <a class="dqa dqa-red" routerLink="/sign-in">{{ lang.t('signIn') }}</a>
      </section>
    </ng-container>
  `,
  styles: [`
    /* ── Skeleton ────────────────────────────────────────────────── */
    .db-skeleton{max-width:1060px;margin:0 auto;display:grid;gap:22px}
    .sk-hero{height:120px;border-radius:20px;background:#ece8df;animation:sk-pulse 1.4s ease infinite}
    .sk-row{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
    .sk-block{display:block;height:60px;border-radius:14px;background:#ece8df;animation:sk-pulse 1.4s ease infinite}
    .sk-card{display:block;height:200px;border-radius:20px;background:#ece8df;animation:sk-pulse 1.4s ease infinite}
    .sk-row:last-child{grid-template-columns:repeat(3,1fr)}
    @keyframes sk-pulse{50%{opacity:.45}}

    /* ── Hero greeting ───────────────────────────────────────────── */
    .db-hero{
      background: linear-gradient(135deg, #14213d 0%, #1c2e50 100%);
      border-radius: 24px;
      margin-bottom: 24px;
      overflow: hidden;
      position: relative;
    }
    .db-hero::before{
      content:''; position:absolute; inset:0;
      background: radial-gradient(ellipse 60% 80% at 90% 50%, rgba(201,21,68,.15) 0%, transparent 65%);
      pointer-events:none;
    }
    .db-hero-inner{
      position: relative; z-index:1;
      display: flex; align-items: center; justify-content: space-between;
      flex-wrap: wrap; gap: 16px;
      padding: clamp(24px,3vw,36px) clamp(24px,3vw,40px);
      max-width: 1060px; margin: 0 auto;
    }
    .db-eyebrow{
      margin: 0 0 8px;
      display: flex; align-items: center; gap: 8px;
      color: #8ba0bb; font: 500 11px 'DM Mono'; letter-spacing: .08em; text-transform: uppercase;
    }
    .db-live-dot{
      width: 7px; height: 7px; border-radius: 50%; background: #13a88a; flex-shrink: 0;
      animation: pulse-dot 2s ease-in-out infinite;
    }
    @keyframes pulse-dot{0%,100%{box-shadow:0 0 0 0 rgba(19,168,138,.5)}50%{box-shadow:0 0 0 5px rgba(19,168,138,0)}}
    .db-greeting h1{
      margin: 0 0 6px;
      font: 700 clamp(28px,4vw,44px)/.95 'Space Grotesk';
      letter-spacing: -.06em; color: #f7f4ec;
    }
    .db-name{color:#c91544}
    .db-sub{margin:0;color:#5a6d84;font-size:13px}

    /* Quick action buttons in hero */
    .db-quick-actions{display:flex;gap:10px;flex-wrap:wrap}
    .dqa{
      display:inline-flex;align-items:center;gap:7px;
      padding:10px 18px;border-radius:11px;font:700 12px 'DM Sans';
      text-decoration:none;transition:transform .15s,box-shadow .15s;flex-shrink:0;
    }
    .dqa-red{background:#c91544;color:#fff;box-shadow:0 6px 18px rgba(201,21,68,.35)}
    .dqa-red:hover{transform:translateY(-2px);box-shadow:0 10px 24px rgba(201,21,68,.45)}
    .dqa-ghost{background:rgba(255,255,255,.08);color:#c8d0df;border:1px solid rgba(255,255,255,.12)}
    .dqa-ghost:hover{background:rgba(255,255,255,.14);transform:translateY(-2px)}

    /* ── Loading / error ─────────────────────────────────────────── */
    .db-loading{max-width:1060px;margin:0 auto 20px}
    .db-error{color:#c91544;font-size:13px;margin-bottom:16px}

    /* ── Body ────────────────────────────────────────────────────── */
    .db-body{max-width:1060px;margin:0 auto}

    /* Stats row */
    .db-stats-row{
      display:flex;align-items:center;
      background:#fff;border:1px solid #ede9e0;border-radius:18px;
      padding:16px 28px;margin-bottom:20px;gap:0;
      box-shadow:0 4px 16px rgba(20,33,61,.05);
    }
    .db-stat{flex:1;display:flex;flex-direction:column;align-items:center;gap:5px;padding:4px 8px}
    .ds-icon{
      display:grid;place-items:center;width:32px;height:32px;border-radius:9px;flex-shrink:0;
    }
    .ds-icon.blood{background:rgba(201,21,68,.1)}
    .ds-icon.teal{background:rgba(19,168,138,.1)}
    .ds-icon.gold{background:rgba(214,160,0,.1)}
    .ds-icon.ink{background:rgba(108,138,173,.1)}
    .ds-val{font:700 18px 'DM Mono';color:#14213d;letter-spacing:-.03em}
    .ds-lbl{font:500 10px 'DM Mono';color:#9ca3af;text-transform:uppercase;letter-spacing:.07em}
    .db-stat-div{width:1px;height:36px;background:#ede9e0;flex-shrink:0}

    /* 3-col grid */
    .db-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-bottom:20px}

    /* Cards */
    .db-card{
      background:#fff;border:1px solid #ede9e0;border-radius:22px;
      padding:24px;
      box-shadow:0 4px 20px rgba(20,33,61,.05);
      display:flex;flex-direction:column;gap:0;
    }

    /* Card head */
    .dc-head{display:flex;align-items:center;gap:10px;margin-bottom:20px}
    .dc-icon-wrap{
      display:grid;place-items:center;width:36px;height:36px;border-radius:10px;flex-shrink:0;
    }
    .dc-red{background:rgba(201,21,68,.1)}
    .dc-teal{background:rgba(19,168,138,.1)}
    .dc-gold{background:rgba(214,160,0,.1)}
    .dc-head h2{margin:0;font:700 16px 'Space Grotesk';color:#14213d;flex:1}
    .dc-see-all{margin-left:auto;font:600 11px 'DM Mono';color:#c91544;text-decoration:none;white-space:nowrap}
    .dc-see-all:hover{text-decoration:underline}

    /* Empty state */
    .dc-empty{display:flex;flex-direction:column;align-items:center;gap:8px;padding:16px 0;text-align:center}
    .dc-empty-icon{display:flex;justify-content:center;margin-bottom:4px}
    .dc-empty p{margin:0;color:#8991a0;font-size:13px;line-height:1.5}

    /* Action buttons */
    .dc-action-btn{
      display:inline-flex;align-items:center;gap:6px;
      padding:9px 16px;border-radius:10px;font:700 12px 'DM Sans';
      text-decoration:none;margin-top:8px;transition:transform .15s;
    }
    .dc-btn-red{background:#c91544;color:#fff;box-shadow:0 4px 12px rgba(201,21,68,.28)}
    .dc-btn-red:hover{transform:translateY(-1px)}
    .dc-btn-outline{background:#faf8f5;border:1px solid #ddd8ce;color:#14213d}
    .dc-btn-outline:hover{border-color:#c91544;color:#c91544;transform:translateY(-1px)}

    /* Donor card internals */
    .dc-donor{display:flex;flex-direction:column;gap:14px}
    .dc-blood-badge{
      display:inline-flex;align-items:center;justify-content:center;
      width:56px;height:56px;border-radius:16px;
      background:linear-gradient(135deg,#c91544 0%,#a50f35 100%);
      color:#fff;font:800 20px 'DM Mono';letter-spacing:-.04em;
      box-shadow:0 8px 22px rgba(201,21,68,.32);
    }
    .dc-donor-info{display:flex;flex-direction:column;gap:6px}
    .dc-city{font:600 14px 'Space Grotesk';color:#14213d}
    .dc-status-chip{
      display:inline-flex;align-items:center;gap:6px;
      padding:5px 10px;border-radius:999px;font:500 11px 'DM Mono';
      background:#13a88a12;color:#07836b;border:1px solid #13a88a30;
    }
    .dc-status-chip:not(.active){background:#f0eee9;color:#8991a0;border-color:#e4dfd3}
    .dc-status-dot{width:6px;height:6px;border-radius:50%;background:#13a88a;flex-shrink:0}
    .dc-status-chip:not(.active) .dc-status-dot{background:#c5c0b7}

    /* List */
    .dc-list{list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:2px}
    .dc-list-link{
      display:flex;align-items:center;gap:10px;
      padding:11px 12px;border-radius:11px;border:1px solid #f0ebe2;
      background:#faf8f5;color:#14213d;font:600 13px 'DM Sans';
      text-decoration:none;transition:background .14s,border-color .14s;
    }
    .dc-list-link:hover{background:#f3ede3;border-color:#e4d5c0;color:#c91544}
    .dc-match-dot{width:7px;height:7px;border-radius:50%;background:#c91544;flex-shrink:0}
    .dc-list-link svg{margin-left:auto;color:#c4bfb5}

    /* Alert list */
    .dc-alert-list{gap:0}
    .dc-alert-item{
      display:flex;align-items:center;gap:10px;
      padding:11px 0;border-bottom:1px solid #f0ebe2;
    }
    .dc-alert-item:last-child{border-bottom:none}
    .dc-alert-dot{width:7px;height:7px;border-radius:50%;background:#d6bd7d;flex-shrink:0}
    .dc-alert-text{font-size:13px;color:#3d4d62;line-height:1.4}

    /* Quick links row */
    .db-quick-row{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
    .db-quick-card{
      display:flex;flex-direction:column;align-items:center;gap:6px;
      padding:20px 16px;background:#fff;border:1px solid #ede9e0;border-radius:18px;
      text-decoration:none;text-align:center;
      box-shadow:0 3px 12px rgba(20,33,61,.04);
      transition:transform .18s,box-shadow .18s,border-color .18s;
    }
    .db-quick-card:hover{transform:translateY(-3px);box-shadow:0 10px 28px rgba(20,33,61,.09);border-color:#e4d5c0}
    .dqc-icon{display:inline-flex}
    .db-quick-card strong{font:700 13px 'Space Grotesk';color:#14213d}
    .db-quick-card small{font-size:11px;color:#9ca3af;line-height:1.4}

    /* Access card (signed out) */
    .access-card{max-width:600px;margin:10vh auto;padding:44px;border-radius:24px;background:#fff;border:1px solid #ede9e0;box-shadow:0 8px 32px rgba(20,33,61,.07)}
    .access-card .eyebrow{margin:0 0 12px;color:#8991a0;font:500 11px 'DM Mono';letter-spacing:.08em;text-transform:uppercase}
    .access-card h1{margin:0 0 12px;font:700 clamp(32px,5vw,52px)/.95 'Space Grotesk';letter-spacing:-.06em;color:#14213d}
    .access-card p{color:#778195;margin:0 0 24px;font-size:14px;line-height:1.6}

    @media(max-width:860px){
      .db-stats-row{flex-wrap:wrap;gap:12px;padding:16px}
      .db-stat{min-width:calc(50% - 12px)}
      .db-stat-div{display:none}
      .db-grid{grid-template-columns:1fr}
      .db-quick-row{grid-template-columns:1fr 1fr}
    }
    @media(max-width:560px){
      .db-hero-inner{flex-direction:column;align-items:flex-start}
      .db-quick-row{grid-template-columns:1fr 1fr}
    }
  `]
})
export class DashboardComponent implements OnInit {
  public lang = inject(LanguageService);
  private router = inject(Router);
  private initialized = false;
  constructor() {
    effect(() => {
      if (!this.authLoaded()) return;
      if (!this.authSignedIn()) this.router.navigate(['/sign-in']);
      else if (!this.initialized) { this.initialized = true; this.load(); }
    });
  }

  data: DashboardData | null = null;
  loading = true; error = '';
  private http = inject(HttpClient);
  
  authLoaded() { return authState.loaded(); }
  authSignedIn() { return authState.signedIn(); }
  get userName() { 
    const u = authState.user();
    if (!u) return '';
    return u.name || u.email?.split('@')[0] || '';
  }
  
  ngOnInit() {}
  private load() {
    this.http.get<DashboardData>('/api/dashboard').subscribe({
      next: res => { this.data = res; this.loading = false; },
      error: () => { this.error = 'Could not load dashboard data.'; this.loading = false; }
    });
  }
}

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <ng-container *ngIf="!authLoaded()">
      <div class="pr-loading"><span class="pr-skel"></span><span class="pr-skel short"></span></div>
    </ng-container>

    <ng-container *ngIf="authLoaded() && authSignedIn()">
      <!-- Dark hero banner -->
      <div class="pr-hero">
        <div class="pr-hero-inner">
          <div class="pr-avatar-wrap">
            <img *ngIf="authState.user()?.picture as pic" [src]="pic" alt="" class="pr-avatar-slot account-avatar">
            <div *ngIf="!authState.user()?.picture" class="pr-avatar-slot account-avatar-fallback">{{ displayName().charAt(0).toUpperCase() }}</div>
          </div>
          <div class="pr-hero-copy">
            <p class="eyebrow" style="color:#d6bd7d;margin:0 0 6px">LifeLink / your profile</p>
            <h1 class="pr-hero-name">{{ profile ? profile.name : displayName() }}</h1>
            <p class="account-email" *ngIf="authState.user()?.email">{{ authState.user()?.email }}</p>
            <div class="pr-chips" *ngIf="profile">
              <span class="pr-chip blood">{{ profile.bloodGroup }}</span>
              <span class="pr-chip" [class.chip-active]="profile.availableForEmergency" [class.chip-standby]="!profile.availableForEmergency">
                {{ profile.availableForEmergency ? '● Ready to donate' : '○ On standby' }}
              </span>
              <span class="pr-chip chip-verified" *ngIf="profile.verificationStatus === 'Verified'">✓ Verified</span>
            </div>
          </div>
          <a class="button primary" routerLink="/donate-blood" *ngIf="!loading && !profile" style="margin-left:auto;flex-shrink:0">Become a donor</a>
        </div>
      </div>

      <div class="pr-body">
        <div *ngIf="loading" class="pr-notice">Loading your profile…</div>
        <div *ngIf="error"   class="pr-notice error">{{ error }}</div>

        <ng-container *ngIf="!loading && profile">
          <!-- Stats bar -->
          <div class="pr-stats">
            <div class="pr-stat"><span class="pr-stat-val">{{ profile.totalDonations || 0 }}</span><span class="pr-stat-lbl">Donations</span></div>
            <div class="pr-stat-sep"></div>
            <div class="pr-stat"><span class="pr-stat-val">{{ profile.city || '—' }}</span><span class="pr-stat-lbl">City</span></div>
            <div class="pr-stat-sep"></div>
            <div class="pr-stat"><span class="pr-stat-val">{{ profile.eligibilityStatus }}</span><span class="pr-stat-lbl">Eligibility</span></div>
            <div class="pr-stat-sep"></div>
            <div class="pr-stat"><span class="pr-stat-val">{{ profile.preferredContact || 'Phone' }}</span><span class="pr-stat-lbl">Contact via</span></div>
          </div>

          <!-- Main 2-col layout -->
          <div class="pr-grid">
            <article class="pr-card">
              <div class="pr-card-header">
                <div>
                  <p class="eyebrow" style="margin:0 0 3px">{{ lang.t('donorDetailsLabel') }}</p>
                  <p class="pr-card-sub">{{ profile.area }}{{ profile.area && profile.province ? ', ' : '' }}{{ profile.province }}</p>
                </div>
                <button class="pr-edit-btn" [class.is-close]="editing" (click)="editing = !editing" type="button">
                  <svg *ngIf="!editing" xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4z"/></svg>
                  <svg *ngIf="editing"  xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                  {{ editing ? lang.t('cancelBtn') : lang.t('editDetails') }}
                </button>
              </div>

              <div *ngIf="!editing" class="pr-detail-grid">
                <div class="pr-detail"><span>{{ lang.t('phoneLabel') }}</span><strong>{{ profile.phone || '—' }}</strong></div>
                <div class="pr-detail"><span>{{ lang.t('cityLabel') }}</span><strong>{{ profile.city || '—' }}</strong></div>
                <div class="pr-detail"><span>{{ lang.t('areaLabel') }}</span><strong>{{ profile.area || '—' }}</strong></div>
                <div class="pr-detail"><span>{{ lang.t('provinceLabel') }}</span><strong>{{ profile.province || '—' }}</strong></div>
              </div>

              <form *ngIf="editing" class="pr-form" (ngSubmit)="save()">
                <div class="pr-2col">
                  <label>{{ lang.t('phoneLabel') }}<input [(ngModel)]="form.phone" name="phone" required minlength="10" placeholder="03xx-xxxxxxx"></label>
                  <label>{{ lang.t('cityLabel') }}<input [(ngModel)]="form.city" name="city" required></label>
                </div>
                <div class="pr-2col">
                  <label>{{ lang.t('provinceLabel') }}<input [(ngModel)]="form.province" name="province" required></label>
                  <label>{{ lang.t('areaLabel') }}<input [(ngModel)]="form.area" name="area" required></label>
                </div>
                <label>{{ lang.t('prefContactLabel') }}<select [(ngModel)]="form.preferredContact" name="preferredContact"><option>Phone</option><option>WhatsApp</option></select></label>
                <label class="pr-check"><input type="checkbox" [(ngModel)]="form.availableForEmergency" name="available"> {{ lang.t('availCheck') }}</label>
                <button class="button primary" type="submit" [disabled]="saving">
                  <span style="display:flex;align-items:center;gap:8px;justify-content:center">
                    <svg *ngIf="!saving" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
                    {{ saving ? lang.t('sendingBtn') : lang.t('saveChanges') }}
                  </span>
                </button>
              </form>
            </article>

            <aside class="pr-side">
              <a class="pr-link-card pr-red" routerLink="/request-blood">
                <span class="pr-link-icon">🩸</span>
                <span class="eyebrow" style="opacity:.65;margin:0">{{ lang.t('prNeedBlood') }}</span>
                <strong>{{ lang.t('prRequestBlood') }}</strong>
                <small>{{ lang.t('prRequestBloodDesc') }}</small>
                <span class="pr-arrow">→</span>
              </a>
              <a class="pr-link-card pr-teal" routerLink="/notifications">
                <span class="pr-link-icon">📬</span>
                <span class="eyebrow" style="opacity:.65;margin:0">{{ lang.t('prInboxLabel') }}</span>
                <strong>{{ lang.t('prAlertsMessages') }}</strong>
                <small>{{ lang.t('prAlertsDesc') }}</small>
                <span class="pr-arrow">→</span>
              </a>
              <a class="pr-link-card pr-ink" routerLink="/donors">
                <span class="pr-link-icon">🔍</span>
                <span class="eyebrow" style="opacity:.65;margin:0">{{ lang.t('prFindDonor') }}</span>
                <strong>{{ lang.t('browseDonors') }}</strong>
                <small>{{ lang.t('prBrowseDesc') }}</small>
                <span class="pr-arrow">→</span>
              </a>
            </aside>
          </div>
        </ng-container>

        <div *ngIf="!loading && !profile" class="pr-empty">
          <div class="pre-left">
            <div class="pre-badge">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none"><path d="M12 2C8 8 4 13 4 17a8 8 0 0 0 16 0C20 13 16 8 12 2z" stroke="#c91544" stroke-width="1.6" fill="#c9154420"/></svg>
            </div>
            <h2 class="pre-title">{{ lang.t('prNoProfile') }}</h2>
            <p class="pre-desc">{{ lang.t('prNoProfileDesc') }}</p>
            <div class="pre-perks">
              <span class="pre-perk"><svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M20 6L9 17l-5-5" stroke="#13a88a" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>Appear in emergency donor searches</span>
              <span class="pre-perk"><svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M20 6L9 17l-5-5" stroke="#13a88a" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>Receive match requests directly</span>
              <span class="pre-perk"><svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M20 6L9 17l-5-5" stroke="#13a88a" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>Track your donation history</span>
            </div>
            <a class="pre-cta" routerLink="/donate-blood">{{ lang.t('prRegisterDonor') }}</a>
          </div>
          <div class="pre-right">
            <div class="pre-stat"><span class="pre-stat-n">3 min</span><span class="pre-stat-l">to register</span></div>
            <div class="pre-stat"><span class="pre-stat-n">Free</span><span class="pre-stat-l">always</span></div>
            <div class="pre-stat pre-stat-red"><span class="pre-stat-n">1 donor</span><span class="pre-stat-l">can save 3 lives</span></div>
          </div>
        </div>
      </div>
    </ng-container>

    <ng-container *ngIf="authLoaded() && !authSignedIn()">
      <section class="access-card">
        <p class="eyebrow">LifeLink / profile</p>
        <h1>{{ lang.t('prSignInH1') }}</h1>
        <p>{{ lang.t('prSignInDesc') }}</p>
        <a class="button primary" routerLink="/sign-in">{{ lang.t('signIn') }}</a>
      </section>
    </ng-container>
  `,
  styles: [`
    .pr-loading{max-width:900px;margin:0 auto;display:grid;gap:14px}
    .pr-skel{display:block;height:22px;border-radius:8px;background:#e4dfd3}
    .pr-skel.short{width:55%}

    .pr-hero{background:linear-gradient(135deg,#14213d 0%,#1c2e50 100%);margin:-clamp(38px,6vw,84px) -clamp(18px,4vw,42px) 0;padding:clamp(32px,5vw,60px) clamp(18px,4vw,42px)}
    .pr-hero-inner{display:flex;align-items:center;gap:20px;max-width:1000px;margin:0 auto;flex-wrap:wrap}
    .pr-avatar-wrap{flex-shrink:0;width:56px;height:56px;border-radius:16px;overflow:hidden;border:2px solid rgba(255,255,255,.15);background:#1e3050}
    .pr-avatar-slot{width:100%;height:100%}
    .account-avatar{object-fit:cover}
    .account-avatar-fallback{display:grid;place-items:center;width:100%;height:100%;font:700 22px 'Space Grotesk';color:#f7f4ec}
    .account-email{margin:0 0 10px;color:#c3cad4;font-size:12px}
    .pr-hero-copy{flex:1;min-width:180px}
    .pr-hero-name{margin:0 0 10px;color:#f7f4ec;font:700 clamp(26px,4vw,42px)/.95 'Space Grotesk';letter-spacing:-.06em}
    .pr-chips{display:flex;flex-wrap:wrap;gap:7px}
    .pr-chip{padding:4px 11px;border-radius:999px;font:600 11px 'DM Mono';letter-spacing:.03em}
    .pr-chip.blood{background:#c91544;color:#fff}
    .chip-active{background:rgba(13,186,154,.15);color:#0cba9a;border:1px solid rgba(13,186,154,.3)}
    .chip-standby{background:rgba(255,255,255,.08);color:#aeb8c7;border:1px solid rgba(255,255,255,.12)}
    .chip-verified{background:rgba(13,186,154,.15);color:#0cba9a;border:1px solid rgba(13,186,154,.3)}

    .pr-body{max-width:1000px;margin:0 auto;padding-top:22px}
    .pr-notice{color:#778195;font-size:13px;margin-bottom:16px}
    .pr-notice.error{color:#c91544}

    .pr-stats{display:flex;align-items:center;padding:18px 22px;border:1px solid #e4dfd3;border-radius:18px;background:#fbfaf6;margin-bottom:18px;gap:0}
    .pr-stat{flex:1;text-align:center;padding:4px 8px}
    .pr-stat-val{display:block;font:600 18px 'Space Grotesk';color:#14213d;letter-spacing:-.02em}
    .pr-stat-lbl{display:block;margin-top:2px;color:#8b92a0;font:500 9px 'DM Mono';text-transform:uppercase;letter-spacing:.07em}
    .pr-stat-sep{width:1px;height:32px;background:#e4dfd3;flex-shrink:0}

    .pr-grid{display:grid;grid-template-columns:minmax(0,1fr) 280px;gap:16px}

    .pr-card{padding:24px;border:1px solid #e4dfd3;border-radius:22px;background:#fbfaf6;box-shadow:0 8px 28px rgba(20,33,61,.05);color:#14213d}
    .pr-card-header{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:18px;color:#14213d}
    .pr-card-header p.eyebrow{color:#8b92a0;font:500 10px 'DM Mono';letter-spacing:.08em;text-transform:uppercase;margin:0 0 3px}
    .pr-card-sub{margin:2px 0 0;color:#8b92a0;font-size:12px}

    .pr-edit-btn{display:inline-flex;align-items:center;gap:6px;padding:7px 13px;border:1px solid #e0dace;border-radius:10px;background:#fff;color:#69748a;font:700 12px 'DM Sans';cursor:pointer;transition:all .15s;white-space:nowrap}
    .pr-edit-btn:hover{border-color:#c91544;color:#c91544}
    .pr-edit-btn.is-close{border-color:rgba(201,21,68,.35);color:#c91544;background:rgba(201,21,68,.05)}

    .pr-detail-grid{display:grid;grid-template-columns:1fr 1fr;gap:11px}
    .pr-detail{display:grid;gap:4px;padding:13px;border:1px solid #ede8df;border-radius:12px;background:#f7f4ec}
    .pr-detail span{color:#8b92a0;font:500 9px 'DM Mono';text-transform:uppercase;letter-spacing:.07em}
    .pr-detail strong{color:#14213d;font:600 14px 'DM Sans';margin-top:2px}

    .pr-form{display:grid;gap:11px;padding-top:16px;border-top:1px solid #e4dfd3;margin-top:4px}
    .pr-2col{display:grid;grid-template-columns:1fr 1fr;gap:10px}
    .pr-form label{display:grid;gap:5px;color:#14213d;font-size:11px;font-weight:700;letter-spacing:.02em}
    .pr-form input,.pr-form select{border:1px solid #ddd8cc;border-radius:10px;padding:10px 12px;background:#fff;color:#14213d;font:inherit;transition:border-color .15s}
    .pr-form input:focus,.pr-form select:focus{border-color:#c91544;outline:none}
    .pr-check{display:flex!important;align-items:center;gap:8px;font-weight:500!important;cursor:pointer}
    .pr-check input{accent-color:#c91544;width:16px;height:16px;flex-shrink:0}

    .pr-side{display:grid;align-content:start;gap:11px}
    .pr-link-card{display:grid;gap:5px;padding:18px 20px;border-radius:20px;text-decoration:none;position:relative;overflow:hidden;transition:transform .18s,box-shadow .18s}
    .pr-link-card:hover{transform:translateY(-2px);box-shadow:0 12px 32px rgba(20,33,61,.1)}
    .pr-red{background:linear-gradient(135deg,#f3ddd9,#eac9c1);color:#8f1e39}
    .pr-teal{background:linear-gradient(135deg,#d9ebe3,#c2dfd4);color:#075e52}
    .pr-ink{background:linear-gradient(135deg,#d9dee5,#c8d0da);color:#14213d}
    .pr-link-icon{font-size:20px;margin-bottom:2px}
    .pr-link-card strong{font:700 17px 'Space Grotesk';color:inherit;letter-spacing:-.03em}
    .pr-link-card small{opacity:.7;line-height:1.5;font-size:11px}
    .pr-arrow{position:absolute;right:16px;bottom:16px;font-size:16px;opacity:.35}

    .pr-empty{display:grid;grid-template-columns:1fr auto;gap:32px;align-items:center;max-width:860px;margin:6vh auto;padding:40px 44px;border:1px solid #e4dfd3;border-radius:24px;background:#fbfaf6;box-shadow:0 4px 24px #14213d08}
    .pre-left{min-width:0}
    .pre-badge{display:grid;place-items:center;width:60px;height:60px;border-radius:18px;background:#c9154410;margin-bottom:20px}
    .pre-title{margin:0 0 10px;font:700 28px 'Space Grotesk';letter-spacing:-.04em;color:#14213d}
    .pre-desc{color:#778195;line-height:1.7;margin:0 0 20px;font-size:14px}
    .pre-perks{display:grid;gap:8px;margin-bottom:26px}
    .pre-perk{display:flex;align-items:center;gap:7px;font-size:12px;color:#14213d;font-weight:500}
    .pre-cta{display:inline-flex;align-items:center;justify-content:center;padding:14px 28px;border-radius:12px;background:#c91544;color:#fff;font:700 13px 'DM Sans';text-decoration:none;letter-spacing:-.01em;box-shadow:0 8px 24px #c9154430;transition:transform .15s,box-shadow .15s}
    .pre-cta:hover{transform:translateY(-2px);box-shadow:0 12px 32px #c9154440}
    .pre-right{display:grid;gap:14px;padding:24px;border-radius:18px;background:#14213d;color:#f7f4ec;min-width:160px}
    .pre-stat{display:grid;gap:3px;text-align:center;padding:14px;border-radius:12px;background:#ffffff0f}
    .pre-stat-n{font:700 22px 'Space Grotesk';letter-spacing:-.04em;color:#d6bd7d}
    .pre-stat-l{font-size:11px;color:#b0a99f}
    .pre-stat-red .pre-stat-n{color:#f08ca0}
    @media(max-width:700px){.pr-empty{grid-template-columns:1fr;padding:28px 24px}.pre-right{display:flex;gap:10px}.pre-stat{flex:1}}

    .access-card{max-width:760px;margin:10vh auto;padding:38px;border-radius:22px;background:#fbfaf6;border:1px solid #ded8ca}
    .access-card h1{margin:15px 0 10px;font:700 clamp(42px,6vw,70px)/.95 'Space Grotesk';letter-spacing:-.07em}
    .access-card p:not(.eyebrow){color:#778195;line-height:1.7}

    @media(max-width:800px){
      .pr-grid{grid-template-columns:1fr}
      .pr-stats{flex-wrap:wrap;gap:10px}
      .pr-stat-sep{display:none}
      .pr-stat{text-align:left}
      .pr-2col{grid-template-columns:1fr}
    }
  `],
})
export class ProfileComponent implements OnInit, AfterViewInit, OnDestroy {
  private router = inject(Router);
  private initialized = false;
  constructor() {
    effect(() => {
      if (!this.authLoaded()) return;
      if (!this.authSignedIn()) this.router.navigate(['/sign-in']);
      else if (!this.initialized) { this.initialized = true; this.load(); }
    });
  }

  private http = inject(HttpClient);
  public authState = authState;
  profile: Donor | null = null; loading = true; saving = false; editing = false; error = '';
  form = { phone: '', city: '', province: '', area: '', preferredContact: 'Phone', availableForEmergency: true };
  authLoaded() { return authState.loaded(); }
  authSignedIn() { return authState.signedIn(); }
  displayName() { return getDisplayName(authState.user()); }
  ngOnInit() {}
  private load() {
    this.http.get<Donor>('/api/donors/me').subscribe({
      next: donor => { this.profile = donor; this.form = { phone: donor.phone || '', city: donor.city, province: donor.province || '', area: donor.area, preferredContact: donor.preferredContact || 'Phone', availableForEmergency: donor.availableForEmergency }; this.loading = false; },
      error: response => { if (response.status !== 404) this.error = 'Your profile could not be loaded.'; this.loading = false; },
    });
  }
  ngAfterViewInit() {}
  save() {
    if (!this.profile) return; this.saving = true;
    this.http.patch<Donor>(`/api/donors/${this.profile.id}`, this.form).subscribe({
      next: donor => { this.profile = donor; this.editing = false; this.saving = false; },
      error: response => { this.error = response.error?.error || 'Profile could not be saved.'; this.saving = false; },
    });
  }
  ngOnDestroy() {}
}

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <ng-container *ngIf="!authLoaded()"><div class="status loading-state"><span class="skeleton"></span><span class="skeleton short"></span></div></ng-container>
    <ng-container *ngIf="authLoaded() && authSignedIn()">
      <section class="page-heading"><div><p class="eyebrow">LifeLink / donate blood</p><h1>{{ lang.t('donateTitle') }}</h1><p>{{ lang.t('donateSubtitle') }}</p></div></section>
      <section class="donate-layout"><article class="donate-card"><div class="stepper"><span [class.active]="step >= 1">01 <small>{{ lang.t('stepScreen') }}</small></span><span [class.active]="step >= 2">02 <small>{{ lang.t('stepProfile') }}</small></span><span [class.active]="step >= 3">03 <small>{{ lang.t('stepReady') }}</small></span></div>
        <div *ngIf="step === 1"><h2>{{ lang.t('step1Title') }}</h2><p>{{ lang.t('step1Desc') }}</p><form class="simple-form" (ngSubmit)="checkEligibility()"><label>{{ lang.t('ageLabel') }}<input type="number" [(ngModel)]="screen.age" name="age" min="16" max="80" required></label><label>{{ lang.t('lastDonationLabel') }}<input type="date" [(ngModel)]="screen.lastDonationDate" name="lastDonationDate"></label><label class="check"><input type="checkbox" [(ngModel)]="screen.healthyToday" name="healthyToday"> {{ lang.t('healthyCheck') }}</label><button class="button primary donate-cta" type="submit" [disabled]="busy"><span class="cta-inner"><svg *ngIf="!busy" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/><path d="m9 12 2 2 4-4"/></svg><span class="cta-spin" *ngIf="busy"></span>{{ busy ? lang.t('checkingElig') : lang.t('continueSafely') }}</span></button></form></div>
        <div *ngIf="step === 2"><h2>{{ lang.t('step2Title') }}</h2><p>{{ lang.t('step2Desc') }}</p><form class="simple-form" (ngSubmit)="createProfile()"><label>{{ lang.t('fullNameLabel') }}<input [(ngModel)]="form.name" name="name" required minlength="2"></label><div class="two-col"><label>{{ lang.t('bloodGroupLabel') }}<select [(ngModel)]="form.bloodGroup" name="bloodGroup"><option *ngFor="let group of bloodGroups">{{ group }}</option></select></label><label>{{ lang.t('ageLabel') }}<input type="number" [(ngModel)]="form.age" name="profileAge" min="16" max="80" required></label></div><div class="two-col"><label>{{ lang.t('cityLabel') }}<input [(ngModel)]="form.city" name="city" required></label><label>{{ lang.t('provinceLabel') }}<input [(ngModel)]="form.province" name="province" required></label></div><label>{{ lang.t('areaLabel') }}<input [(ngModel)]="form.area" name="area" required></label><label>{{ lang.t('phoneLabel') }}<input [(ngModel)]="form.phone" name="phone" required minlength="10"></label><label>{{ lang.t('prefContactLabel') }}<select [(ngModel)]="form.preferredContact" name="preferredContact"><option>Phone</option><option>WhatsApp</option></select></label><label class="check"><input type="checkbox" [(ngModel)]="form.availableForEmergency" name="available"> {{ lang.t('availCheck') }}</label><button class="button primary donate-cta" type="submit" [disabled]="busy"><span class="cta-inner"><svg *ngIf="!busy" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12V22H4V12"/><path d="M22 7H2v5h20V7z"/><path d="M12 22V7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/></svg><span class="cta-spin" *ngIf="busy"></span>{{ busy ? lang.t('creatingProfile') : lang.t('createDonorProfile') }}</span></button></form></div>
        <div *ngIf="step === 3" class="success-state"><span class="success-icon">✓</span><h2>{{ lang.t('readyToHelp') }}</h2><p>{{ message }}</p><div class="actions"><a class="button primary" routerLink="/profile">{{ lang.t('openMyProfile') }}</a><a class="button secondary" routerLink="/notifications">{{ lang.t('viewAlertsBtn') }}</a></div></div><div *ngIf="error" class="form-error">{{ error }}</div>
      </article><aside class="donate-aside"><b>{{ lang.t('beforeDonate') }}</b><ol><li>{{ lang.t('donateTip1') }}</li><li>{{ lang.t('donateTip2') }}</li><li>{{ lang.t('donateTip3') }}</li><li>{{ lang.t('donateTip4') }}</li></ol></aside></section>
    </ng-container>
    <ng-container *ngIf="authLoaded() && !authSignedIn()"><section class="access-card"><p class="eyebrow">LifeLink / donate blood</p><h1>{{ lang.t('signInToRegister') }}</h1><p>{{ lang.t('signInToRegisterDesc') }}</p><a class="button primary" routerLink="/sign-in">{{ lang.t('signIn') }}</a></section></ng-container>
  `,
  styles: [`.donate-layout{display:grid;grid-template-columns:minmax(0,1fr) 280px;gap:18px;max-width:1000px;margin:0 auto}.donate-card{padding:26px;border:1px solid #ded8ca;border-radius:20px;background:#fbfaf6}.donate-card h2{margin:26px 0 8px;font:600 28px 'Space Grotesk';letter-spacing:-.05em}.donate-card p{margin:0;color:#778195;line-height:1.6}.stepper{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.stepper span{padding:12px;border-radius:11px;background:#ece8df;color:#8991a0;font:500 11px 'DM Mono'}.stepper span.active{background:#14213d;color:#d6bd7d}.stepper small{display:block;margin-top:5px;color:#fff;font:500 10px 'DM Sans'}.simple-form{display:grid;gap:13px;margin-top:24px}.simple-form label{display:grid;gap:6px;color:#14213d;font-size:12px;font-weight:700}.simple-form input:not([type=checkbox]),.simple-form select{border:1px solid #ded8ca;border-radius:10px;padding:11px;background:#fbfaf6;color:#14213d}.simple-form .check{display:flex;align-items:center;gap:8px;font-weight:500}.simple-form .check input{accent-color:#c91544}.two-col{display:grid;grid-template-columns:1fr 1fr;gap:12px}.donate-cta{width:100%;padding:15px 22px!important;margin-top:6px;border-radius:14px!important;font-size:14px!important;background:linear-gradient(135deg,#c91544 0%,#a50f35 100%)!important;box-shadow:0 12px 32px rgba(201,21,68,.32),0 2px 6px rgba(201,21,68,.18)!important;transition:transform .2s,box-shadow .2s,opacity .2s!important}.donate-cta:hover:not(:disabled){transform:translateY(-2px)!important;box-shadow:0 18px 40px rgba(201,21,68,.38),0 4px 10px rgba(201,21,68,.22)!important}.donate-cta:active:not(:disabled){transform:translateY(0)!important;box-shadow:0 8px 20px rgba(201,21,68,.25)!important}.donate-cta:disabled{opacity:.6!important;cursor:not-allowed!important;transform:none!important}.cta-inner{display:flex;align-items:center;justify-content:center;gap:9px}.cta-spin{width:15px;height:15px;border:2px solid rgba(255,255,255,.35);border-top-color:#fff;border-radius:50%;animation:spin .7s linear infinite;flex-shrink:0}@keyframes spin{to{transform:rotate(360deg)}}.donate-aside{align-self:start;padding:22px;border-radius:18px;background:#d9ebe3;color:#075e52;font-size:12px;line-height:1.6}.donate-aside ol{margin:14px 0 0;padding-left:20px}.donate-aside li{margin:9px 0}.success-state{text-align:center;padding:28px 10px}.success-icon{display:grid;place-items:center;width:54px;height:54px;margin:0 auto 20px;border-radius:50%;background:#13a88a;color:#fff;font-size:24px}.success-state h2{margin:0 0 9px}.actions{display:flex;justify-content:center;flex-wrap:wrap;gap:10px;margin-top:22px}.form-error{margin-top:16px;padding:12px;border-radius:10px;background:#c9154410;color:#c91544;font-size:12px}@media(max-width:760px){.donate-layout{grid-template-columns:1fr}.two-col{grid-template-columns:1fr}}`],
})
export class DonateBloodComponent {
  public lang = inject(LanguageService);
  private router = inject(Router);
  constructor() {
    effect(() => {
      if (this.authLoaded() && !this.authSignedIn()) {
        this.router.navigate(['/sign-in']);
      }
    });
  }

  step = 1; busy = false; error = ''; message = '';
  bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  screen = { age: 18, healthyToday: true, lastDonationDate: '' };
  form = { name: '', phone: '', city: '', province: '', area: '', bloodGroup: 'O+', age: 18, preferredContact: 'Phone', availableForEmergency: true };
  private http = inject(HttpClient);
  authLoaded() { return authState.loaded(); }
  authSignedIn() { return authState.signedIn(); }
  checkEligibility() {
    this.busy = true; this.error = '';
    this.http.post<{ eligible: boolean; reason: string }>('/api/eligibility/check', { age: this.screen.age, healthyToday: this.screen.healthyToday, lastDonationDate: this.screen.lastDonationDate || null }).subscribe({
      next: result => { this.busy = false; if (!result.eligible) { this.error = result.reason; return; } this.step = 2; this.form.age = this.screen.age; },
      error: () => { this.error = 'Eligibility check is unavailable. Please try again.'; this.busy = false; },
    });
  }
  createProfile() {
    this.busy = true; this.error = '';
    this.http.post<Donor>('/api/donors', this.form).subscribe({
      next: donor => { this.message = `${donor.name}, your ${donor.bloodGroup} donor profile is active. You will receive a LifeLink alert when a compatible match is needed.`; this.step = 3; this.busy = false; },
      error: response => { this.error = response.error?.error || 'Donor profile could not be created.'; this.busy = false; },
    });
  }
}

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <ng-container *ngIf="!authLoaded()"><div class="status loading-state"><span class="skeleton"></span><span class="skeleton short"></span></div></ng-container>
    <ng-container *ngIf="authLoaded() && !authSignedIn()">
      <section class="access-card"><p class="eyebrow">LifeLink / request blood</p><h1>{{ lang.t('signInReq') }}</h1><p>{{ lang.t('signInReqDesc') }}</p><a class="button primary" routerLink="/sign-in">{{ lang.t('signIn') }}</a></section>
    </ng-container>
    <ng-container *ngIf="authLoaded() && authSignedIn()">
      <section class="page-heading">
        <div><p class="eyebrow">LifeLink / request blood</p><h1>{{ lang.t('requestTitle') }}</h1><p>{{ lang.t('requestDesc') }}</p></div>
        <span class="heading-note">Private matching</span>
      </section>

      <!-- step progress -->
      <div class="stepper">
        <div class="step" [class.active]="step === 1" [class.done]="step > 1">
          <span class="step-num">{{ step > 1 ? '✓' : '01' }}</span>
          <span class="step-label">{{ lang.t('stepDetails') }}</span>
        </div>
        <div class="step-line"></div>
        <div class="step" [class.active]="step === 2" [class.done]="step > 2">
          <span class="step-num">{{ step > 2 ? '✓' : '02' }}</span>
          <span class="step-label">{{ lang.t('stepMatch') }}</span>
        </div>
        <div class="step-line"></div>
        <div class="step" [class.active]="step === 3">
          <span class="step-num">03</span>
          <span class="step-label">{{ lang.t('stepChat') }}</span>
        </div>
      </div>

      <!-- STEP 1: Details form -->
      <div *ngIf="step === 1" class="req-layout">
        <article class="req-card">
          <h2>{{ lang.t('patientDetails') }}</h2>
          <p class="sub">{{ lang.t('patientDetailsDesc') }}</p>
          <form class="simple-form" novalidate (ngSubmit)="submit()">
            <div class="two-col">
              <label>Patient name<input [(ngModel)]="form.patientName" name="patientName" required maxlength="100" placeholder="Full name of the patient"></label>
              <label>Blood group<select [(ngModel)]="form.bloodGroup" name="bloodGroup" required><option *ngFor="let g of bloodGroups" [value]="g">{{ g }}</option></select></label>
            </div>
            <div class="two-col">
              <label>Units needed<input type="number" [(ngModel)]="form.units" name="units" min="1" max="20" step="1" required></label>
              <label>Emergency level<select [(ngModel)]="form.emergencyLevel" name="emergencyLevel" required><option>CRITICAL</option><option>URGENT</option><option>NORMAL</option></select></label>
            </div>
            <label>Hospital name<input [(ngModel)]="form.hospitalName" name="hospitalName" required maxlength="160" placeholder="Full hospital name"></label>
            <div class="two-col">
              <label>City<select [(ngModel)]="form.city" name="city" required><option *ngFor="let c of cities" [value]="c">{{ c }}</option></select></label>
              <label>Area / sector<input [(ngModel)]="form.area" name="area" required maxlength="120" placeholder="e.g. Gulberg, F-8"></label>
            </div>
            <label>Required by<input type="datetime-local" [(ngModel)]="form.requiredBy" [min]="minimumRequiredBy" name="requiredBy" required><small class="field-hint">Choose a future date and time.</small></label>
            <div class="two-col">
              <label>Attendant name<input [(ngModel)]="form.attendantName" name="attendantName" required maxlength="100" placeholder="Person waiting at hospital"></label>
              <label>Attendant phone<input [(ngModel)]="form.attendantPhone" name="attendantPhone" required maxlength="20" inputmode="tel" placeholder="0300 0000000"></label>
            </div>
            <label>Additional notes <span class="opt">(optional)</span><textarea [(ngModel)]="form.notes" name="notes" rows="3" maxlength="1000" placeholder="Ward number, landmark, or anything else the donor should know"></textarea></label>
            <div *ngIf="error" class="form-error">{{ error }}</div>
            <button class="button primary full" type="submit" [disabled]="busy">
              <span *ngIf="!busy">Find matching donors →</span>
              <span *ngIf="busy" class="spinner-row"><span class="btn-spinner"></span>Searching for compatible donors…</span>
            </button>
          </form>
        </article>
        <aside class="req-aside">
          <div class="aside-block">
            <p class="aside-title">{{ lang.t('whatHappensNext') }}</p>
            <ol>
              <li>{{ lang.t('nextStep1') }}</li>
              <li>{{ lang.t('nextStep2') }}</li>
              <li>{{ lang.t('nextStep3') }}</li>
              <li>{{ lang.t('nextStep4') }}</li>
            </ol>
          </div>
          <div class="aside-block urgent" *ngIf="form.emergencyLevel === 'CRITICAL'">
            <p class="aside-title">{{ lang.t('criticalRequest') }}</p>
            <p>{{ lang.t('criticalDesc') }}</p>
          </div>
        </aside>
      </div>

      <!-- STEP 2: Matched donors -->
      <div *ngIf="step === 2" class="match-step">
        <div class="match-header">
          <div>
            <p class="eyebrow" *ngIf="createdRequest">Request {{ createdRequest.requestCode || '' }}</p>
            <h2>{{ matchedDonors.length }} {{ lang.t('reqMatchedH2') }}</h2>
            <p class="match-sub">{{ form.bloodGroup }} · {{ form.city }} · {{ form.units }} unit(s) · {{ form.emergencyLevel }}</p>
          </div>
          <button class="button secondary small" type="button" (click)="step = 1">Edit details</button>
        </div>

        <div *ngIf="!matchedDonors.length" class="no-match">
          <strong>No available donors in {{ form.city }} right now.</strong>
          <span>Your request has been saved and will notify any compatible donor as soon as they become available. Check <a routerLink="/notifications">Alerts</a> for responses.</span>
          <a class="button secondary" routerLink="/notifications">Go to Alerts</a>
        </div>

        <div class="donor-grid">
          <article class="donor-match-card" *ngFor="let donor of matchedDonors">
            <div class="dmc-left">
              <div class="blood-badge">{{ donor.bloodGroup }}</div>
              <div>
                <h3>{{ donor.name }}</h3>
                <p>{{ donor.city }} · {{ donor.area }}</p>
                <div class="tags">
                  <span>{{ donor.age }} yrs</span>
                  <span class="tag-ready" *ngIf="donor.availableForEmergency">Available</span>
                  <span *ngIf="!donor.availableForEmergency">Standby</span>
                  <span>{{ donor.eligibilityStatus }}</span>
                </div>
              </div>
            </div>
            <button class="button primary small select-btn" type="button"
              [disabled]="selectingDonorId === donor.id"
              (click)="selectDonor(donor)">
              {{ selectingDonorId === donor.id ? '…' : 'Select →' }}
            </button>
          </article>
        </div>
      </div>

    </ng-container>
  `,
  styles: [`
    .page-heading{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;max-width:960px;margin:0 auto 32px}
    .page-heading h1{margin:14px 0 10px;font:700 clamp(36px,5vw,58px)/.95 'Space Grotesk';letter-spacing:-.06em}
    .page-heading>div>p:last-child{margin:0;color:#778195;line-height:1.7}
    .heading-note{padding:8px 14px;border:1px solid #ded8ca;border-radius:99px;font-size:10px;font-weight:700;color:#778195;white-space:nowrap}
    .status,.empty{padding:28px;border:1px solid #e4dfd3;border-radius:18px;background:#fbfaf6;color:#778195}
    .loading-state{display:grid;gap:10px;max-width:960px;margin:0 auto}
    .skeleton{display:block;height:12px;border-radius:5px;background:#ece8df;animation:sk 1.4s ease-in-out infinite}.skeleton.short{width:30%}
    .access-card{max-width:480px;margin:0 auto;padding:40px 32px;border:1px solid #e4dfd3;border-radius:22px;background:#fbfaf6;text-align:center}
    .access-card h1{margin:10px 0 12px;font:700 34px 'Space Grotesk';letter-spacing:-.05em}.access-card p{color:#778195;line-height:1.7;margin:0 0 22px}

    /* stepper */
    .stepper{display:flex;align-items:center;max-width:440px;margin:0 auto 38px}
    .step{display:flex;flex-direction:column;align-items:center;gap:5px;flex-shrink:0}
    .step-num{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;border:2px solid #ded8ca;background:#fbfaf6;font:600 11px 'DM Mono';color:#9ca3af;transition:all .2s}
    .step.active .step-num{border-color:#c91544;background:#c91544;color:#fff}
    .step.done .step-num{border-color:#13a88a;background:#13a88a;color:#fff}
    .step-label{font-size:10px;font-weight:700;color:#9ca3af;letter-spacing:.04em;text-transform:uppercase}
    .step.active .step-label{color:#14213d}.step.done .step-label{color:#13a88a}
    .step-line{flex:1;height:2px;background:#ede9e0;margin:0 10px;margin-bottom:14px}

    /* Step 1 */
    .req-layout{display:grid;grid-template-columns:minmax(0,1fr) 260px;gap:18px;max-width:960px;margin:0 auto}
    .req-card{padding:28px;border:1px solid #e4dfd3;border-radius:20px;background:#fbfaf6}
    .req-card h2{margin:0 0 6px;font:700 22px 'Space Grotesk';letter-spacing:-.04em}
    .req-card .sub{margin:0 0 22px;color:#778195;font-size:13px;line-height:1.7}
    .simple-form{display:grid;gap:14px}
    .simple-form label{display:grid;gap:7px;font-size:11px;font-weight:700;color:#69748a;letter-spacing:.03em}
    .simple-form input:not([type=checkbox]),.simple-form select,.simple-form textarea{padding:11px 13px;border:1px solid #ddd8cc;border-radius:11px;background:#fff;color:#14213d;font:inherit;outline:none;transition:border-color .15s}
    .simple-form input:focus,.simple-form select:focus,.simple-form textarea:focus{border-color:#c91544}
    .two-col{display:grid;grid-template-columns:1fr 1fr;gap:12px}
    .field-hint{color:#9ca3af;font-size:10px;font-weight:500;margin-top:2px}
    .opt{font-weight:500;color:#9ca3af}
    .form-error{padding:12px 14px;border-radius:10px;background:#c9154410;color:#c91544;font-size:12px}
    .button{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:0;border-radius:11px;padding:13px 20px;font-size:12px;font-weight:700;cursor:pointer;transition:opacity .15s}
    .button.primary{background:#c91544;color:#fff}.button.secondary{border:1px solid #ded8ca;background:#fbfaf6;color:#14213d}
    .button.small{padding:9px 14px;font-size:11px}.button.full{width:100%;padding:15px;font-size:13px;margin-top:4px}
    .button:disabled{opacity:.55;cursor:wait}
    .spinner-row{display:flex;align-items:center;gap:9px}
    .btn-spinner{width:14px;height:14px;border:2px solid #ffffff55;border-top-color:#fff;border-radius:50%;animation:spin .7s linear infinite;flex-shrink:0}
    .req-aside{align-self:start;display:grid;gap:12px}
    .aside-block{padding:18px 20px;border-radius:16px;background:#f3ddd9;color:#8f1e39;font-size:12px;line-height:1.6}
    .aside-block.urgent{background:#fff3e0;color:#7c4a00}
    .aside-title{margin:0 0 10px;font:700 12px 'Space Grotesk'}
    .aside-block ol{margin:0;padding-left:18px}.aside-block li{margin:7px 0}
    .aside-block p:last-child{margin:0}

    /* Step 2 */
    .match-step{max-width:960px;margin:0 auto}
    .match-header{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;margin-bottom:24px}
    .match-header h2{margin:4px 0 4px;font:700 28px 'Space Grotesk';letter-spacing:-.05em}
    .match-sub{margin:0;font-size:13px;color:#778195}
    .no-match{display:grid;gap:12px;padding:28px;border:1px dashed #d4cfc6;border-radius:18px;color:#778195}
    .no-match strong{color:#14213d}.no-match a{color:#c91544;font-weight:600}
    .donor-grid{display:grid;gap:12px}
    .donor-match-card{display:flex;align-items:center;gap:18px;padding:18px 20px;border:1px solid #e4dfd3;border-radius:17px;background:#fbfaf6;transition:border-color .15s,box-shadow .15s}
    .donor-match-card:hover{border-color:#c9154433;box-shadow:0 2px 14px #c9154410}
    .dmc-left{display:flex;align-items:center;gap:16px;flex:1;min-width:0}
    .blood-badge{display:grid;place-items:center;width:54px;height:54px;border:1px solid #c915443d;border-radius:16px;background:#c9154412;color:#c91544;font:600 16px 'DM Mono';flex-shrink:0}
    .dmc-left h3{margin:0 0 3px;font:600 17px 'Space Grotesk'}.dmc-left p{margin:0 0 6px;font-size:12px;color:#778195}
    .tags{display:flex;flex-wrap:wrap;gap:5px}
    .tags span{padding:4px 8px;border:1px solid #e4dfd3;border-radius:99px;font-size:10px;color:#778195}
    .tag-ready{border-color:#13a88a44!important;background:#13a88a10;color:#07836b!important}
    .select-btn{flex-shrink:0;min-width:84px}

    @keyframes sk{50%{opacity:.45}}@keyframes spin{to{transform:rotate(360deg)}}
    @media(max-width:760px){.req-layout{grid-template-columns:1fr}.two-col{grid-template-columns:1fr}.page-heading{display:block}.heading-note{display:inline-flex;margin-top:14px}.match-header{display:block;gap:10px}.match-header .button{margin-top:12px}.dmc-left{flex-wrap:wrap}.donor-match-card{flex-wrap:wrap}.select-btn{width:100%}}
  `],
})
export class RequestBloodComponent implements OnInit {
  public lang = inject(LanguageService);
  private router = inject(Router);
  private http = inject(HttpClient);
  private route = inject(ActivatedRoute);

  constructor() {
    effect(() => {
      if (this.authLoaded() && !this.authSignedIn()) this.router.navigate(['/sign-in']);
    });
  }

  step = 1;
  busy = false; error = '';
  createdRequest: any = null;
  matchedDonors: Donor[] = [];
  selectingDonorId: string | null = null;

  bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  cities = ['Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan', 'Peshawar', 'Quetta', 'Hyderabad', 'Gujranwala', 'Sialkot', 'Bahawalpur', 'Abbottabad', 'Sukkur', 'Mardan', 'Muzaffarabad', 'Gwadar'];
  minimumRequiredBy = toDateTimeLocal(new Date(Date.now() + 15 * 60_000));
  form = { patientName: '', bloodGroup: 'O+', units: 1, hospitalName: '', city: 'Karachi', area: '', emergencyLevel: 'URGENT', requiredBy: '', attendantName: '', attendantPhone: '', notes: '' };

  authLoaded() { return authState.loaded(); }
  authSignedIn() { return authState.signedIn(); }
  ngOnInit() {}

  private validate(): string | null {
    const f = this.form;
    if (!f.patientName.trim() || f.patientName.trim().length < 2) return 'Patient name must be at least 2 characters.';
    if (!f.hospitalName.trim() || f.hospitalName.trim().length < 2) return 'Hospital name must be at least 2 characters.';
    if (!f.city) return 'Please select a city.';
    if (!f.area.trim() || f.area.trim().length < 2) return 'Area must be at least 2 characters.';
    if (!Number.isInteger(Number(f.units)) || Number(f.units) < 1 || Number(f.units) > 20) return 'Units must be a whole number from 1 to 20.';
    if (!f.requiredBy) return 'Please set the required-by date and time.';
    if (new Date(f.requiredBy).getTime() <= Date.now()) return 'Required-by date and time must be in the future.';
    if (!f.attendantName.trim() || f.attendantName.trim().length < 2) return 'Attendant name must be at least 2 characters.';
    if (!f.attendantPhone.trim() || f.attendantPhone.trim().length < 10) return 'Attendant phone must be at least 10 digits.';
    if (!/^[0-9+() -]{10,20}$/.test(f.attendantPhone.trim())) return 'Attendant phone can only contain numbers, spaces, and + ( ) -.';
    return null;
  }

  submit() {
    this.error = '';
    const err = this.validate();
    if (err) { this.error = err; return; }

    this.busy = true;
    const parsed = new Date(this.form.requiredBy);
    const level = this.form.emergencyLevel === 'ROUTINE' ? 'NORMAL' : this.form.emergencyLevel;
    const payload = { ...this.form, requiredBy: parsed.toISOString(), emergencyLevel: level };

    // Save request + fetch compatible donors in parallel
    forkJoin({
      request: this.http.post<any>('/api/requests', payload),
      donors: this.http.get<any>(`/api/donors?bloodGroup=${encodeURIComponent(this.form.bloodGroup)}&city=${encodeURIComponent(this.form.city)}&available=true`),
    }).subscribe({
      next: ({ request, donors }) => {
        this.createdRequest = request;
        const raw: unknown[] = Array.isArray(donors) ? donors : (donors?.donors ?? []);
        this.matchedDonors = raw.map((item: any) => ({
          id: item.id ?? '', name: item.name ?? 'Donor', phone: item.phone, email: item.email,
          bloodGroup: item.bloodGroup ?? item.blood_group ?? '—',
          city: item.city ?? '', province: item.province ?? '', area: item.area ?? '',
          age: Number(item.age ?? 0),
          availableForEmergency: Boolean(item.availableForEmergency ?? item.available_for_emergency),
          verificationStatus: item.verificationStatus ?? 'Verified',
          eligibilityStatus: item.eligibilityStatus ?? 'Eligible',
          preferredContact: item.preferredContact ?? '',
        }));
        this.busy = false;
        this.step = 2;
      },
      error: (resp: any) => {
        const detail = typeof resp.error === 'string' ? resp.error : resp.error?.error;
        this.error = detail || (resp.status === 401 ? 'Session expired — please sign in again.' : 'Could not submit the request. Please try again.');
        this.busy = false;
      },
    });
  }

  selectDonor(donor: Donor) {
    this.selectingDonorId = donor.id;
    const u = authState.user();
    const senderName = u?.name || 'LifeLink User';
    const subject = `Blood request: ${this.form.patientName} needs ${this.form.units} unit(s) of ${this.form.bloodGroup} at ${this.form.hospitalName}, ${this.form.city}`;
    const body = `Hi ${donor.name},\n\nI am coordinating a blood request and need your help.\n\nPatient: ${this.form.patientName}\nBlood group: ${this.form.bloodGroup}\nUnits: ${this.form.units}\nEmergency level: ${this.form.emergencyLevel}\nHospital: ${this.form.hospitalName}, ${this.form.city} – ${this.form.area}\nAttendant: ${this.form.attendantName} (${this.form.attendantPhone})\n${this.form.notes ? '\nNotes: ' + this.form.notes : ''}\n\nPlease let me know if you can help. Thank you.`;
    this.http.post<any>('/api/tickets', { donorId: donor.id, subject, message: body, senderName }).subscribe({
      next: ticket => { this.selectingDonorId = null; this.step = 3; this.router.navigate(['/tickets', ticket.id]); },
      error: () => { this.selectingDonorId = null; },
    });
  }
}

interface Donor { id: string; name: string; phone?: string; email?: string; province?: string; bloodGroup: string; city: string; area: string; age: number; availableForEmergency: boolean; verificationStatus: string; eligibilityStatus: string; preferredContact?: string; lastDonationDate?: string; totalDonations?: number; }
interface BloodRequest { id: string; requestId: string; patientName?: string; bloodGroup: string; units: number; hospitalName: string; city: string; area: string; emergencyLevel: string; requiredBy: string; status: string; }
interface Hospital { id: string; name: string; kind: string; city: string; area: string; address: string; phone: string; emergencyPhone: string; mapsQuery: string; services: string; bedsAvailable?: number; oxygenAvailable?: boolean; available: boolean; capacityLabel: string; availabilityUpdatedAt: string; verified: boolean; }
interface Medicine { id: string; name: string; dosage: string; frequency: string; scheduleTime: string; notes: string; active: boolean; lastTakenAt: string; takenCount: number; taken: boolean; takenToday: number; timesPerDay: number; }
function timesPerDayForFrequency(frequency: string): number {
  const normalized = (frequency || '').trim().toLowerCase();
  if (!normalized) return 1;
  const twiceVariants = new Set(Object.values(copy).map(langCopy => (langCopy['elderFreqTwice'] || '').trim().toLowerCase()).filter(Boolean));
  return twiceVariants.has(normalized) ? 2 : 1;
}
interface FamilyMember { id: string; name: string; relation: string; phone?: string; status?: string; alertsEnabled: boolean; locationAllowed: boolean; }
interface Notification { id: string; type: string; title: string; message: string; link?: string; read: boolean; createdAt: string; }

function listFrom(value: unknown, key: string): unknown[] {
  if (Array.isArray(value)) return value;
  if (value && typeof value === 'object' && Array.isArray((value as Record<string, unknown>)[key])) return (value as Record<string, unknown>)[key] as unknown[];
  return [];
}
function text(value: unknown, fallback = ''): string { return typeof value === 'string' || typeof value === 'number' ? String(value) : fallback; }

function toDateTimeLocal(value: Date): string {
  const offset = value.getTimezoneOffset();
  return new Date(value.getTime() - offset * 60_000).toISOString().slice(0, 16);
}

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <section class="page-heading"><div><p class="eyebrow">{{ lang.t('donorsEyebrow') }}</p><h1>{{ lang.t('donors') }}</h1><p>{{ lang.t('donorsPageDesc') }}</p></div><div class="heading-note"><span class="status-dot"></span>{{ filteredDonors.length }} {{ lang.t('donors') }} · {{ offline.online() ? lang.t('liveDirectory') : lang.t('deviceCache') }}</div></section>
    <div class="donor-toolbar" *ngIf="!loading && donors.length">
      <div class="donor-search-wrap">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
        <input type="search" [(ngModel)]="searchQuery" placeholder="Search by name, city, or area...">
      </div>
      <div class="bg-pills" role="group" aria-label="Filter by blood group">
        <button type="button" class="bg-pill" [class.active]="selectedBloodGroup === ''" (click)="selectedBloodGroup = ''">All</button>
        <button type="button" class="bg-pill" *ngFor="let bg of bloodGroups" [class.active]="selectedBloodGroup === bg" (click)="selectedBloodGroup = bg">{{ bg }}</button>
      </div>
    </div>
    <div *ngIf="loading" class="status loading-state"><span class="skeleton short"></span><span class="skeleton"></span><span class="skeleton"></span></div>
    <div *ngIf="error && !donors.length" class="status error">{{ lang.t('liveDataUnavailable') }} <button type="button" (click)="load()">{{ lang.t('tryAgain') }}</button></div>
    <div *ngIf="stale && donors.length" class="notice">{{ lang.t('staleNotice') }}</div>
    <div *ngIf="!loading && !error && !filteredDonors.length" class="empty"><strong>{{ lang.t('noMatchingDonors') }}</strong><span>{{ lang.t('tryAnotherCity') }}</span></div>
    <section class="cards">
      <div class="donor-wrap" *ngFor="let donor of filteredDonors">
        <article class="donor-card">
          <div class="blood">{{ donor.bloodGroup }}</div>
          <div class="card-main">
            <div class="card-title"><h2>{{ donor.name }}</h2><span class="pill" [class.ready]="donor.availableForEmergency">{{ donor.availableForEmergency ? lang.t('availableLabel') : lang.t('standbyLabel') }}</span></div>
            <p>{{ donor.city }} · {{ donor.area }}</p>
            <div class="tags"><span>{{ donor.age }} {{ lang.t('yearsLabel') }}</span><span>{{ donor.eligibilityStatus }}</span><span>{{ donor.verificationStatus }}</span></div>
          </div>
          <button *ngIf="authSignedIn()" class="button secondary small msg-btn" type="button" (click)="openComposer(donor.id)">
            {{ activeComposer === donor.id ? lang.t('cancelBtn') : lang.t('msgBtn') }}
          </button>
        </article>
        <div class="composer" *ngIf="activeComposer === donor.id">
          <p class="composer-to">{{ lang.t('composerToLabel') }} <strong>{{ donor.name }}</strong> · {{ donor.bloodGroup }} · {{ donor.city }}</p>
          <label class="composer-label">{{ lang.t('subjectLabel') }}<input class="composer-input" [(ngModel)]="composerSubject" maxlength="200" [placeholder]="lang.t('composerSubjectPlaceholder')" [disabled]="composerBusy"></label>
          <label class="composer-label">{{ lang.t('messageLabel') }}<textarea class="composer-textarea" [(ngModel)]="composerMessage" rows="4" maxlength="4000" [placeholder]="lang.t('composerMsgPlaceholder')" [disabled]="composerBusy"></textarea></label>
          <div class="composer-footer">
            <span class="composer-error" *ngIf="composerError">{{ composerError }}</span>
            <button class="button primary small" type="button" (click)="sendComposer(donor)" [disabled]="composerBusy">{{ composerBusy ? lang.t('sendingBtn') : lang.t('sendMessageBtn') }}</button>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .page-heading{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;max-width:880px;margin:0 auto 38px}.page-heading h1{margin:15px 0 12px;font:700 clamp(42px,6vw,70px)/.95 'Space Grotesk';letter-spacing:-.07em}.page-heading>div:first-child>p:last-child{margin:0;color:#778195;line-height:1.7}
    .heading-note{display:flex;align-items:center;gap:8px;padding:10px 12px;border:1px solid #ded8ca;border-radius:10px;background:#fbfaf6;color:#69748a;font:500 10px 'DM Mono';white-space:nowrap}.status-dot{display:inline-block;width:7px;height:7px;border-radius:50%;background:#13a88a}
    .status,.empty{padding:28px;border:1px solid #e4dfd3;border-radius:18px;background:#fbfaf6;color:#778195}.status.error{color:#c91544}.status button{margin-left:8px;border:0;background:none;color:#c91544;font-weight:700;text-decoration:underline;cursor:pointer}
    .loading-state{display:grid;gap:10px}.skeleton{display:block;height:12px;width:68%;border-radius:5px;background:#ece8df;animation:skeleton 1.4s ease-in-out infinite}.skeleton.short{width:25%}
    .notice{margin-bottom:12px;padding:12px 15px;border-radius:10px;background:#efa90018;color:#795300;font-size:12px}.empty{display:grid;gap:7px}.empty strong{color:#14213d}
    .donor-toolbar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;max-width:1120px;margin:0 auto 22px;padding:14px 16px;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;box-shadow:0 1px 3px rgba(15,23,42,.04)}
    .donor-search-wrap{display:flex;align-items:center;gap:9px;flex:1 1 240px;padding:0 12px;border:1px solid #e2e8f0;border-radius:11px;background:#f8fafc;color:#64748b}
    .donor-search-wrap input{width:100%;border:0!important;background:transparent!important;padding:9px 0!important;font-size:13.5px;color:#0f172a;box-shadow:none!important}
    .bg-pills{display:flex;flex-wrap:wrap;gap:6px}
    .bg-pill{border:1px solid #e2e8f0;border-radius:999px;padding:6px 12px;background:#ffffff;color:#475569;font:600 12px 'DM Mono';cursor:pointer;transition:all .14s ease}
    .bg-pill:hover{border-color:#fda4af;color:#e11d48;background:#fff1f2}
    .bg-pill.active{border-color:#e11d48;background:#e11d48;color:#ffffff;box-shadow:0 4px 10px -2px rgba(225,29,72,.35)}
    .cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;max-width:1120px;margin:0 auto}.donor-wrap{display:grid;gap:0;align-content:start}
    .donor-card{display:flex;align-items:center;gap:16px;padding:18px 20px;border:1px solid #e2e8f0;border-radius:18px;background:#ffffff;box-shadow:0 1px 3px rgba(15,23,42,.04),0 8px 24px -10px rgba(15,23,42,.06);transition:transform .16s ease,box-shadow .16s ease,border-color .16s ease}
    .donor-card:hover{transform:translateY(-2px);border-color:#cbd5e1;box-shadow:0 4px 10px rgba(15,23,42,.05),0 16px 32px -12px rgba(15,23,42,.1)}
    .donor-card:has(+.composer){border-radius:18px 18px 0 0;border-bottom-color:transparent}
    .blood{display:grid;place-items:center;width:54px;height:54px;border:1px solid #fecdd3;border-radius:15px;background:linear-gradient(135deg,#fff1f2,#ffe4e6);color:#e11d48;font:700 17px 'Space Grotesk';flex-shrink:0}
    .card-main{min-width:0;flex:1}.card-title{display:flex;align-items:center;gap:9px;flex-wrap:wrap}.card-title h2{margin:0;font:700 16.5px 'Space Grotesk';color:#0f172a;letter-spacing:-.02em}.card-main p{margin:5px 0 8px;color:#64748b;font-size:13px}
    .pill,.tags span{display:inline-flex;align-items:center;border:1px solid #e2e8f0;border-radius:999px;padding:3px 9px;background:#f8fafc;color:#475569;font-size:11px;font-weight:500}.pill.ready{border-color:#a7f3d0;background:#ecfdf5;color:#047857;font-weight:600}.tags{display:flex;flex-wrap:wrap;gap:6px}
    .msg-btn{flex-shrink:0}
    .composer{padding:18px 20px 20px;border:1px solid #e2e8f0;border-top:1px dashed #cbd5e1;border-radius:0 0 18px 18px;background:#f8fafc;display:grid;gap:12px}
    .composer-to{margin:0;font-size:12px;color:#64748b}.composer-to strong{color:#0f172a}
    .composer-label{display:grid;gap:6px;font-size:11.5px;font-weight:600;color:#475569}
    .composer-input,.composer-textarea{padding:10px 12px;border:1px solid #cbd5e1;border-radius:10px;background:#ffffff;font-size:13px;font-family:inherit;color:#0f172a;resize:vertical;outline:none;transition:border-color .15s}.composer-input:focus,.composer-textarea:focus{border-color:#e11d48}
    .composer-footer{display:flex;justify-content:flex-end;align-items:center;gap:12px}.composer-error{font-size:12px;color:#e11d48}
    .button{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:0;border-radius:10px;padding:11px 16px;font-size:12.5px;font-weight:600;cursor:pointer}.button.primary{background:#e11d48;color:#fff}.button.secondary{border:1px solid #cbd5e1;background:#ffffff;color:#0f172a}.button.small{padding:8px 13px;font-size:12px}.button:disabled{opacity:.55;cursor:wait}
    @keyframes skeleton{50%{opacity:.45}}
    @media(max-width:860px){.cards{grid-template-columns:1fr}}
    @media(max-width:650px){.page-heading{display:block}.heading-note{display:inline-flex;margin-top:14px}.donor-card{align-items:flex-start;flex-wrap:wrap}.blood{width:46px;height:46px}.msg-btn{margin-left:62px}}
  `],
})
export class DonorsComponent {
  donors: Donor[] = []; loading = true; error = false; stale = false;
  searchQuery = '';
  selectedBloodGroup = '';
  readonly bloodGroups = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];
  activeComposer: string | null = null;
  composerSubject = ''; composerMessage = '';
  composerBusy = false; composerError = '';
  private http = inject(HttpClient);
  private router = inject(Router);
  public lang = inject(LanguageService);
  public offline = inject(OfflineService);
  authSignedIn() { return authState.signedIn(); }
  constructor() { this.load(); }
  get filteredDonors(): Donor[] {
    const q = this.searchQuery.trim().toLowerCase();
    return this.donors.filter(d => {
      if (this.selectedBloodGroup && d.bloodGroup !== this.selectedBloodGroup) return false;
      if (!q) return true;
      return `${d.name} ${d.city} ${d.area} ${d.bloodGroup}`.toLowerCase().includes(q);
    });
  }
  openComposer(id: string) {
    this.activeComposer = this.activeComposer === id ? null : id;
    this.composerSubject = ''; this.composerMessage = ''; this.composerError = '';
  }
  sendComposer(donor: Donor) {
    if (!this.composerSubject.trim() || !this.composerMessage.trim()) {
      this.composerError = 'Please enter a subject and message.'; return;
    }
    this.composerBusy = true; this.composerError = '';
    const u = authState.user();
    const senderName = u?.name || 'LifeLink User';
    this.http.post<any>('/api/tickets', {
      donorId: donor.id,
      subject: this.composerSubject.trim(),
      message: this.composerMessage.trim(),
      senderName,
    }).subscribe({
      next: ticket => { this.composerBusy = false; this.activeComposer = null; this.router.navigate(['/tickets', ticket.id]); },
      error: (e: any) => { this.composerError = e?.error?.error || 'Message could not be sent.'; this.composerBusy = false; },
    });
  }
  private normalize(value: unknown): Donor[] {
    return listFrom(value, 'donors').map((item) => {
      const row = (item || {}) as Record<string, unknown>;
      return { id: text(row['id']), name: text(row['name'], 'LifeLink donor'), phone: text(row['phone']), email: text(row['email']), bloodGroup: text(row['bloodGroup'], text(row['blood_group'], '—')), city: text(row['city'], 'Pakistan'), province: text(row['province']), area: text(row['area'], 'Nearby'), age: Number(row['age'] || 0), availableForEmergency: Boolean(row['availableForEmergency'] ?? row['available_for_emergency']), verificationStatus: text(row['verificationStatus'], 'Verified'), eligibilityStatus: text(row['eligibilityStatus'], 'Eligible'), preferredContact: text(row['preferredContact']) };
    });
  }
  load() {
    this.loading = true; this.error = false;
    this.http.get<unknown>('/api/donors').subscribe({
      next: value => { this.donors = this.normalize(value); this.offline.cacheDonors(this.donors); this.loading = false; },
      error: () => { this.donors = this.offline.cachedDonors(); this.stale = this.donors.length > 0; this.error = this.donors.length === 0; this.loading = false; },
    });
  }
}

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="page-heading"><div><p class="eyebrow">{{ lang.t('msgEyebrow') }}</p><h1>{{ lang.t('msgConversationsTitle') }}</h1><p>{{ lang.t('msgConversationsDesc') }}</p></div><a class="button secondary small" routerLink="/donors">{{ lang.t('browseDonorsBtn') }}</a></section>
    <div *ngIf="loading" class="status loading-state"><span class="skeleton short"></span><span class="skeleton"></span><span class="skeleton"></span></div>
    <div *ngIf="!loading && !tickets.length" class="empty"><strong>{{ lang.t('msgEmptyTitle') }}</strong><span>{{ lang.t('msgEmptyDesc') }}</span></div>
    <div class="ticket-list">
      <a class="ticket-card" *ngFor="let t of tickets" [routerLink]="['/tickets', t.id]">
        <div class="tc-top"><span class="tc-code">{{ t.ticketCode }}</span><span class="tc-badge" [class.open]="t.status==='OPEN'">{{ t.status }}</span></div>
        <h3 class="tc-subject">{{ t.subject }}</h3>
        <p class="tc-meta">{{ lang.t('msgWithPrefix') }} {{ t.requesterClerkId === myId ? t.donorName : t.requesterName }}</p>
        <span class="tc-date">{{ t.updatedAt | date:'d MMM, h:mm a' }}</span>
      </a>
    </div>
  `,
  styles: [`
    .page-heading{display:flex;justify-content:space-between;align-items:center;gap:20px;max-width:880px;margin:0 auto 38px}.page-heading h1{margin:15px 0 10px;font:700 clamp(36px,5vw,60px)/.95 'Space Grotesk';letter-spacing:-.06em}.page-heading>div>p:last-child{margin:0;color:#778195;line-height:1.7}
    .status,.empty{padding:28px;border:1px solid #e4dfd3;border-radius:18px;background:#fbfaf6;color:#778195}.empty{display:grid;gap:7px}.empty strong{color:#14213d}.empty a{color:#c91544;font-weight:600}
    .loading-state{display:grid;gap:10px}.skeleton{display:block;height:12px;width:68%;border-radius:5px;background:#ece8df;animation:skeleton 1.4s ease-in-out infinite}.skeleton.short{width:25%}
    .ticket-list{display:grid;gap:10px;max-width:880px;margin:0 auto}
    .ticket-card{display:grid;gap:5px;padding:18px 20px;border:1px solid #e4dfd3;border-radius:16px;background:#fbfaf6;text-decoration:none;color:inherit;transition:border-color .15s,box-shadow .15s}.ticket-card:hover{border-color:#c91544;box-shadow:0 2px 12px #c9154414}
    .tc-top{display:flex;align-items:center;gap:10px}.tc-code{font:600 11px 'DM Mono';color:#c91544;letter-spacing:.04em}.tc-badge{padding:3px 8px;border-radius:99px;font-size:10px;font-weight:700;border:1px solid #e4dfd3;color:#778195}.tc-badge.open{border-color:#13a88a44;background:#13a88a10;color:#07836b}
    .tc-subject{margin:0;font:600 16px 'Space Grotesk';color:#14213d}.tc-meta{margin:0;font-size:12px;color:#778195}.tc-date{font-size:11px;color:#9ca3af}
    .button{display:inline-flex;align-items:center;border:0;border-radius:10px;padding:10px 16px;font-size:11px;font-weight:700;cursor:pointer}.button.secondary{border:1px solid #ded8ca;background:#fbfaf6;color:#14213d}.button.small{padding:9px 12px}
    @keyframes skeleton{50%{opacity:.45}}
    @media(max-width:650px){.page-heading{display:block}.page-heading a{margin-top:16px;display:inline-flex}}
  `],
})
export class TicketsComponent {
  tickets: any[] = []; loading = true;
  get myId() { return authState.user()?.id; }
  private http = inject(HttpClient); public lang = inject(LanguageService);
  constructor() { this.load(); }
  load() {
    this.http.get<any[]>('/api/tickets').subscribe({
      next: t => { this.tickets = t || []; this.loading = false; },
      error: () => this.loading = false,
    });
  }
}

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div *ngIf="!ticket && !loadError" class="status loading-state"><span class="skeleton short"></span><span class="skeleton"></span></div>
    <div *ngIf="loadError" class="status error">{{ lang.t('msgLoadError') }} <a routerLink="/tickets">{{ lang.t('msgBackToMessages') }}</a></div>
    <ng-container *ngIf="ticket">
      <section class="ticket-header">
        <div class="th-back"><a routerLink="/tickets" class="back-link">{{ lang.t('msgBackToMessages') }}</a></div>
        <div class="th-meta"><span class="tc-code">{{ ticket.ticketCode }}</span><span class="tc-badge open">{{ ticket.status }}</span></div>
        <h1>{{ ticket.subject }}</h1>
        <p class="th-parties">{{ ticket.requesterName }} → {{ ticket.donorName }}</p>
      </section>
      <div class="thread">
        <div class="msg-row" *ngFor="let m of messages" [class.mine]="m.senderClerkId === myId">
          <div class="bubble">
            <div class="bubble-meta"><strong>{{ m.senderName }}</strong><span>{{ formatTime(m.sentAt) }}</span></div>
            <p class="bubble-body">{{ m.body }}</p>
          </div>
        </div>
        <div *ngIf="!messages.length" class="thread-empty">{{ lang.t('msgThreadEmpty') }}</div>
      </div>
      <form class="reply-bar" (ngSubmit)="send()">
        <textarea class="reply-input" [(ngModel)]="draft" name="draft" rows="3" maxlength="4000" [placeholder]="lang.t('msgReplyPlaceholder')" [disabled]="sending"></textarea>
        <div class="reply-footer">
          <span class="reply-error" *ngIf="sendError">{{ sendError }}</span>
          <button class="button primary" type="submit" [disabled]="sending || !draft.trim()">{{ sending ? lang.t('msgSending') : lang.t('msgSendReply') }}</button>
        </div>
      </form>
    </ng-container>
  `,
  styles: [`
    .status,.empty{padding:28px;border:1px solid #e4dfd3;border-radius:18px;background:#fbfaf6;color:#778195}.status.error{color:#c91544}.status a{color:#c91544;font-weight:600}
    .loading-state{display:grid;gap:10px}.skeleton{display:block;height:12px;width:68%;border-radius:5px;background:#ece8df;animation:skeleton 1.4s ease-in-out infinite}.skeleton.short{width:25%}
    .ticket-header{max-width:720px;margin:0 auto 30px}.th-back{margin-bottom:14px}.back-link{font-size:12px;color:#778195;text-decoration:none;font-weight:600}.back-link:hover{color:#c91544}
    .th-meta{display:flex;align-items:center;gap:10px;margin-bottom:8px}.tc-code{font:600 11px 'DM Mono';color:#c91544;letter-spacing:.04em}.tc-badge{padding:3px 8px;border-radius:99px;font-size:10px;font-weight:700;border-color:#13a88a44;background:#13a88a10;color:#07836b}
    .ticket-header h1{margin:0 0 6px;font:700 clamp(24px,4vw,40px)/.95 'Space Grotesk';letter-spacing:-.05em;color:#14213d}.th-parties{margin:0;font-size:12px;color:#9ca3af}
    .thread{max-width:720px;margin:0 auto 24px;display:grid;gap:14px}
    .msg-row{display:flex}.msg-row.mine{justify-content:flex-end}
    .bubble{max-width:78%;padding:14px 16px;border-radius:16px;border:1px solid #e4dfd3;background:#fbfaf6}.msg-row.mine .bubble{background:#14213d;border-color:#14213d;color:#fff}
    .bubble-meta{display:flex;align-items:baseline;gap:10px;margin-bottom:6px;font-size:10px;font-weight:700;color:#9ca3af}.msg-row.mine .bubble-meta{color:#ffffff88}.bubble-meta strong{color:#14213d;font-size:11px}.msg-row.mine .bubble-meta strong{color:#fff}
    .bubble-body{margin:0;font-size:14px;line-height:1.65;white-space:pre-wrap}
    .thread-empty{padding:24px;text-align:center;color:#9ca3af;font-size:13px}
    .reply-bar{max-width:720px;margin:0 auto;display:grid;gap:10px;padding:20px;border:1px solid #e4dfd3;border-radius:18px;background:#fbfaf6}
    .reply-input{padding:12px 14px;border:1px solid #ddd8cc;border-radius:12px;font-size:14px;font-family:inherit;color:#14213d;resize:vertical;outline:none;transition:border-color .15s}.reply-input:focus{border-color:#c91544}
    .reply-footer{display:flex;justify-content:flex-end;align-items:center;gap:12px}.reply-error{font-size:12px;color:#c91544}
    .button{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:0;border-radius:10px;padding:13px 20px;font-size:13px;font-weight:700;cursor:pointer}.button.primary{background:#c91544;color:#fff}.button:disabled{opacity:.55;cursor:wait}
    @keyframes skeleton{50%{opacity:.45}}
  `],
})
export class TicketDetailComponent implements OnInit, OnDestroy {
  ticket: any = null; messages: any[] = [];
  draft = ''; sending = false; sendError = ''; loadError = false;
  private http = inject(HttpClient); public lang = inject(LanguageService);
  private route = inject(ActivatedRoute);
  private timer?: number;
  get myId() { return authState.user()?.id; }
  ngOnInit() { this.load(); this.timer = window.setInterval(() => this.poll(), 6000); }
  ngOnDestroy() { if (this.timer) window.clearInterval(this.timer); }
  load() {
    const id = this.route.snapshot.paramMap.get('id'); if (!id) return;
    this.http.get<any>(`/api/tickets/${id}`).subscribe({
      next: t => { this.ticket = t; this.messages = t.messages || []; },
      error: () => { this.loadError = true; },
    });
  }
  poll() {
    const id = this.route.snapshot.paramMap.get('id'); if (!id || !this.ticket) return;
    this.http.get<any>(`/api/tickets/${id}`).subscribe({ next: t => { this.messages = t.messages || []; } });
  }
  send() {
    const id = this.route.snapshot.paramMap.get('id'); if (!id || !this.draft.trim()) return;
    this.sending = true; this.sendError = '';
    const u = authState.user();
    const senderName = u?.name || 'LifeLink User';
    const body = this.draft.trim(); this.draft = '';
    this.http.post<any>(`/api/tickets/${id}/messages`, { body, senderName }).subscribe({
      next: () => { this.sending = false; this.poll(); },
      error: () => { this.draft = body; this.sendError = this.lang.t('msgReplyError'); this.sending = false; },
    });
  }
  formatTime(t: string) {
    return new Date(t).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  }
}

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="page-heading"><div><p class="eyebrow">{{ lang.t('requestsEyebrow') }}</p><h1>{{ lang.t('requests') }}</h1><p>{{ lang.t('requestsPageDesc') }}</p></div></section>
    <div *ngIf="loading" class="status loading-state"><span class="skeleton"></span><span class="skeleton"></span></div><div *ngIf="error" class="status error">{{ lang.t('unavailable') }} <button type="button" (click)="load()">{{ lang.t('tryAgain') }}</button></div><div *ngIf="!loading && !error && !requests.length" class="empty"><strong>{{ lang.t('noRequests') }}</strong><span>{{ lang.t('noRequestsDesc') }}</span></div>
    <section class="cards"><article class="request-card" *ngFor="let request of requests"><div class="blood">{{ request.bloodGroup }}</div><div class="card-main"><div class="card-title"><h2>{{ request.units }} {{ request.units === 1 ? lang.t('unitSingle') : lang.t('unitPlural') }}</h2><span class="pill urgent">{{ request.emergencyLevel }}</span></div><p>{{ request.hospitalName }} · {{ request.city }} · {{ request.area }}</p><div class="tags"><span>{{ request.status }}</span><span>{{ lang.t('requiredByPrefix') }} {{ request.requiredBy | date:'mediumDate' }}</span></div></div><a class="arrow" [routerLink]="['/requests', request.id]" aria-label="Open request details">{{ lang.t('openBtn') }}</a></article></section>
  `,
  styles: [`.page-heading{max-width:700px;margin:0 auto 38px}.page-heading h1{margin:15px 0 12px;font:700 clamp(42px,6vw,70px)/.95 'Space Grotesk';letter-spacing:-.07em}.page-heading>div>p:last-child{margin:0;color:#778195;line-height:1.7}.status,.empty{padding:28px;border:1px solid #e4dfd3;border-radius:18px;background:#fbfaf6;color:#778195;max-width:880px;margin:0 auto}.status.error{color:#c91544}.status button{border:0;background:none;color:#c91544;font-weight:700;text-decoration:underline;cursor:pointer}.loading-state{display:grid;gap:12px}.skeleton{display:block;width:62%;height:12px;border-radius:5px;background:#ece8df;animation:skeleton 1.4s ease-in-out infinite}.empty{display:grid;gap:7px}.empty strong{color:#14213d}.cards{display:grid;gap:13px;max-width:880px;margin:0 auto}.request-card{display:flex;align-items:center;gap:18px;padding:18px;border:1px solid #e4dfd3;border-radius:17px;background:#fbfaf6}.blood{display:grid;place-items:center;width:58px;height:58px;border:1px solid #c915443d;border-radius:17px;background:#c9154412;color:#c91544;font:500 17px 'DM Mono'}.card-main{min-width:0;flex:1}.card-title{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.card-title h2{margin:0;font:600 18px 'Space Grotesk'}.card-main p{margin:6px 0;color:#778195;font-size:13px}.pill,.tags span{display:inline-flex;border:1px solid #e4dfd3;border-radius:99px;padding:5px 8px;color:#778195;font-size:10px}.pill.urgent{border-color:#c9154444;background:#c9154410;color:#c91544}.tags{display:flex;flex-wrap:wrap;gap:6px}.arrow{font-size:11px;color:#c91544;font-weight:700}`],
})
export class RequestsComponent {
  requests: BloodRequest[] = []; loading = true; error = false;
  private http = inject(HttpClient); public lang = inject(LanguageService);
  constructor() { this.load(); }
  load() {
    this.loading = true; this.error = false;
    this.http.get<BloodRequest[]>('/api/requests').subscribe({ next: value => { this.requests = Array.isArray(value) ? value : []; this.loading = false; }, error: () => { this.error = true; this.loading = false; } });
  }
}

interface AiImageAttachment { mimeType: string; data: string; previewUrl?: string; name?: string; }
interface AiChatMessage { role: 'user' | 'assistant'; content: string; image?: AiImageAttachment; }
interface AiConversation { id: string; title: string; messages: AiChatMessage[]; updatedAt: number; }

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
<div class="ai-shell">
  <div class="sb-overlay" *ngIf="sidebarOpen" (click)="sidebarOpen=false"></div>
  <aside class="ai-sidebar" [class.sb-open]="sidebarOpen">
    <div class="sb-head">
      <div class="sb-brand"><div class="sb-logo"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg></div><span>{{ lang.t('healthAILabel') }}</span></div>
      <button class="sb-new-btn" (click)="newChat()"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg> {{ lang.t('aiNewChat') }}</button>
    </div>
    <div class="sb-section-label">{{ lang.t('aiConversationsLabel') }}</div>
    <div class="sb-conv-list">
      <div class="sb-empty-convs" *ngIf="!conversations.length"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg><span>{{ lang.t('aiNoConversations') }}</span></div>
      <div class="sb-conv" *ngFor="let c of conversations" [class.sb-conv-active]="c.id === activeConvId" (click)="openConv(c)">
        <svg class="sb-conv-ico" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
        <span class="sb-conv-title">{{ c.title }}</span>
        <button class="sb-conv-del" (click)="deleteConv(c.id, $event)" [title]="lang.t('aiDeleteTitle')"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
      </div>
    </div>
    <div class="sb-footer">
      <div class="sb-safety-card"><strong>{{ lang.t('aiEmergencyTitle') }}</strong><p>{{ lang.t('aiEmergencyBody') }}</p></div>
      <div class="sb-privacy-note">{{ lang.t('aiPrivacyNote') }}</div>
    </div>
  </aside>
  <div class="ai-main">
    <div class="ai-topbar">
      <button class="ai-menu-btn" (click)="sidebarOpen=!sidebarOpen" [attr.aria-label]="lang.t('aiMenuAria')"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg></button>
      <div class="ai-topbar-center">
        <div class="ai-topbar-name"><span class="ai-status-dot"></span>{{ lang.t('aiTopbarName') }}</div>
        <span class="ai-topbar-sub">{{ lang.t('aiTopbarSub') }}</span>
      </div>
      <button class="ai-new-top" (click)="newChat()" [title]="lang.t('aiNewChat')"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg></button>
    </div>
    <div class="ai-messages" #messagesEl>
      <div class="ai-messages-inner">
        <div class="ai-welcome" *ngIf="!messages.length && !pending">
          <div class="welcome-orb"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg></div>
          <h2>{{ lang.t('aiTopbarName') }}</h2>
          <p style="white-space:pre-line">{{ lang.t('aiWelcomeBody') }}</p>
          <div class="welcome-chips">
            <button class="wc" (click)="quickAsk(lang.t('aiChip1Prompt'))">{{ lang.t('aiChip1') }}</button>
            <button class="wc" (click)="quickAsk(lang.t('aiChip2Prompt'))">{{ lang.t('aiChip2') }}</button>
            <button class="wc" (click)="quickAsk(lang.t('aiChip3Prompt'))">{{ lang.t('aiChip3') }}</button>
            <button class="wc" (click)="quickAsk(lang.t('aiChip4Prompt'))">{{ lang.t('aiChip4') }}</button>
            <button class="wc" (click)="quickAsk(lang.t('aiChip5Prompt'))">{{ lang.t('aiChip5') }}</button>
            <button class="wc" (click)="quickAsk(lang.t('aiChip6Prompt'))">{{ lang.t('aiChip6') }}</button>
          </div>
        </div>
        <div class="ai-row" *ngFor="let m of messages" [class.row-user]="m.role==='user'" [class.row-ai]="m.role==='assistant'">
          <div class="ai-avatar av-ai" *ngIf="m.role==='assistant'"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg></div>
          <div class="ai-bubble" [class.bbl-user]="m.role==='user'" [class.bbl-ai]="m.role==='assistant'">
            <img *ngIf="m.image?.previewUrl && m.image?.mimeType !== 'application/pdf'" class="ai-msg-img" [src]="m.image!.previewUrl" [alt]="m.image?.name || 'Attached image'">
            <div *ngIf="m.image && (m.image.mimeType === 'application/pdf' || !m.image.previewUrl)" class="ai-msg-pdf">
              <span class="ai-pdf-badge">{{ m.image.mimeType === 'application/pdf' ? 'PDF' : 'IMG' }}</span>
              <span class="ai-pdf-name">{{ m.image.name || (m.image.mimeType === 'application/pdf' ? 'Medical Report.pdf' : 'Image attached') }}</span>
            </div>
            <div *ngIf="m.content" [innerHTML]="formatContent(m.content)"></div>
          </div>
          <div class="ai-avatar av-user" *ngIf="m.role==='user'"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></div>
        </div>
        <div class="ai-row row-ai" *ngIf="pending">
          <div class="ai-avatar av-ai"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg></div>
          <div class="ai-bubble bbl-ai bbl-typing"><span class="dot"></span><span class="dot"></span><span class="dot"></span></div>
        </div>
        <div class="scroll-anchor" #scrollAnchor></div>
      </div>
    </div>
    <div class="ai-input-zone">
      <div class="ai-input-wrap">
        <div class="ai-img-preview-row" *ngIf="pendingImage">
          <div class="ai-img-chip">
            <img *ngIf="pendingImage.mimeType !== 'application/pdf'" [src]="pendingImage.previewUrl" [alt]="pendingImage.name || 'Selected image'">
            <span *ngIf="pendingImage.mimeType === 'application/pdf'" class="ai-pdf-badge">PDF</span>
            <span class="ai-img-chip-name">{{ pendingImage.name || (pendingImage.mimeType === 'application/pdf' ? 'Medical Report.pdf' : 'Image attached') }}</span>
            <button type="button" class="ai-img-chip-del" (click)="clearImage()" title="Remove attachment" aria-label="Remove attachment">×</button>
          </div>
        </div>
        <p class="ai-img-error" *ngIf="imageError">{{ imageError }}</p>
        <div class="ai-input-box">
          <input #fileInput type="file" accept="image/png,image/jpeg,image/webp,image/gif,application/pdf,.pdf" style="display:none" (change)="onImageSelected($event)">
          <button type="button" class="ai-attach-btn" (click)="fileInput.click()" [disabled]="pending" title="Add image or PDF report" aria-label="Add image or PDF report" data-testid="ai-attach-image-btn">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>
          </button>
          <textarea [(ngModel)]="input" name="input" [placeholder]="lang.t('aiInputPlaceholder')" rows="1" maxlength="4000" [disabled]="pending" (keydown)="onKey($event)" (input)="autoResize($event)" (paste)="onPaste($event)" #inputEl></textarea>
          <button class="ai-send-btn" (click)="send()" [disabled]="(!input.trim() && !pendingImage) || pending" [title]="lang.t('aiSendTitle')"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg></button>
        </div>
        <p class="ai-disclaimer">{{ lang.t('aiDisclaimer') }}</p>
      </div>
    </div>
  </div>
</div>
  `,
  styles: [`
    :host{flex:1 1 0;min-height:0;display:flex;flex-direction:column;overflow:hidden;font-family:'DM Sans',sans-serif}
    .ai-shell{position:relative;flex:1 1 0;min-height:0;width:100%;display:flex;background:#f8fafc;overflow:hidden}
    .ai-sidebar{width:clamp(220px,21vw,272px);flex-shrink:0;height:100%;min-height:0;display:flex;flex-direction:column;background:#ffffff;border-right:1px solid #e2e8f0;overflow:hidden;transition:transform .25s cubic-bezier(.4,0,.2,1)}
    .sb-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:14px 14px;border-bottom:1px solid #f1f5f9;flex-shrink:0}
    .sb-brand{display:flex;align-items:center;gap:9px;font:700 13px 'Space Grotesk';color:#14213d}
    .sb-logo{display:grid;place-items:center;width:30px;height:30px;border-radius:9px;background:linear-gradient(135deg,#13a88a,#0e7d69);color:#fff;flex-shrink:0;box-shadow:0 4px 10px #13a88a28}
    .sb-new-btn{display:inline-flex;align-items:center;gap:5px;border:1px solid #d4cfc4;border-radius:8px;padding:6px 10px;background:#faf8f3;color:#14213d;font:600 11.5px 'DM Sans';cursor:pointer;white-space:nowrap;transition:background .15s,border-color .15s,color .15s}
    .sb-new-btn:hover{background:#fff;border-color:#c91544;color:#c91544}
    .sb-section-label{padding:11px 14px 6px;color:#8e8881;font:600 10px 'DM Mono';letter-spacing:.08em;text-transform:uppercase;flex-shrink:0}
    .sb-conv-list{flex:1 1 0;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:0 8px 8px}
    .sb-conv-list::-webkit-scrollbar{width:4px}
    .sb-conv-list::-webkit-scrollbar-thumb{background:#d4cfc4;border-radius:4px}
    .sb-empty-convs{display:flex;flex-direction:column;align-items:center;gap:8px;padding:28px 0;color:#aba59c;font-size:12px}
    .sb-conv{display:flex;align-items:center;gap:7px;padding:8px 9px;border-radius:10px;cursor:pointer;color:#4e5b6e;font-size:12.5px;line-height:1.35;transition:background .12s,color .12s;margin-bottom:2px}
    .sb-conv:hover{background:#e5e1d8;color:#14213d}
    .sb-conv.sb-conv-active{background:#fff;color:#14213d;font-weight:600;box-shadow:0 1px 4px #14213d10}
    .sb-conv-ico{flex-shrink:0;opacity:.55}
    .sb-conv-title{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .sb-conv-del{flex-shrink:0;display:none;border:0;background:none;color:#9a9490;cursor:pointer;padding:3px;border-radius:5px;opacity:.75;line-height:1}
    .sb-conv:hover .sb-conv-del{display:flex}
    .sb-conv-del:hover{opacity:1;color:#c91544}
    .sb-footer{padding:10px 12px 12px;border-top:1px solid #e0dbd0;display:flex;flex-direction:column;gap:7px;flex-shrink:0}
    .sb-safety-card{padding:10px 11px;border-radius:10px;background:#fdeef2;border:1px solid #c9154426}
    .sb-safety-card strong{display:block;margin-bottom:3px;color:#a00f34;font-size:11px}
    .sb-safety-card p{margin:0;color:#8f3040;font-size:11px;line-height:1.45}
    .sb-privacy-note{color:#9a9490;font-size:10px;line-height:1.4;text-align:center}
    .ai-main{flex:1 1 0;min-width:0;min-height:0;display:flex;flex-direction:column;height:100%;background:#f8fafc;overflow:hidden}
    .ai-topbar{display:flex;align-items:center;gap:10px;padding:0 18px;height:52px;background:rgba(255,255,255,.92);backdrop-filter:blur(12px);border-bottom:1px solid #e2e8f0;flex-shrink:0}
    .ai-menu-btn{display:none;place-items:center;width:34px;height:34px;border:1px solid #ddd8ce;border-radius:9px;background:#fff;color:#4e5b6e;cursor:pointer;flex-shrink:0;transition:background .12s,border-color .12s,color .12s}
    .ai-new-top{display:grid;place-items:center;width:34px;height:34px;border:1px solid #ddd8ce;border-radius:9px;background:#fff;color:#4e5b6e;cursor:pointer;flex-shrink:0;transition:background .12s,border-color .12s,color .12s}
    .ai-menu-btn:hover,.ai-new-top:hover{background:#fff;border-color:#c91544;color:#c91544}
    .ai-topbar-center{flex:1;min-width:0;text-align:center}
    .ai-topbar-name{display:inline-flex;align-items:center;gap:7px;font:700 13.5px 'Space Grotesk';color:#14213d}
    .ai-status-dot{width:7px;height:7px;border-radius:50%;background:#13a88a;box-shadow:0 0 0 3px #13a88a28;flex-shrink:0}
    .ai-topbar-sub{display:block;color:#8e8881;font-size:10.5px;margin-top:1px}
    .ai-messages{flex:1 1 0;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:24px 20px 20px;scroll-behavior:smooth}
    .ai-messages::-webkit-scrollbar{width:6px}
    .ai-messages::-webkit-scrollbar-thumb{background:#d4cfc4;border-radius:6px}
    .ai-messages::-webkit-scrollbar-thumb:hover{background:#beb8aa}
    .ai-messages-inner{width:100%;max-width:820px;min-height:100%;margin:0 auto;display:flex;flex-direction:column;gap:14px}
    .ai-welcome{display:flex;flex-direction:column;align-items:center;text-align:center;gap:10px;max-width:540px;margin:auto;padding:24px 16px}
    .welcome-orb{display:grid;place-items:center;width:60px;height:60px;border-radius:18px;background:linear-gradient(135deg,#13a88a,#0e7d69);color:#fff;box-shadow:0 12px 28px #13a88a30;margin-bottom:4px}
    .ai-welcome h2{margin:0;font:700 clamp(19px,2.2vw,24px) 'Space Grotesk';letter-spacing:-.04em;color:#14213d}
    .ai-welcome p{margin:0;color:#6f7a8c;font-size:13.5px;line-height:1.6}
    .welcome-chips{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:8px}
    .wc{display:inline-flex;align-items:center;gap:5px;padding:8px 13px;border:1px solid #ddd8ce;border-radius:99px;background:#fff;color:#4e5b6e;font:500 12px 'DM Sans';cursor:pointer;transition:border-color .15s,background .15s,color .15s,transform .12s;white-space:nowrap}
    .wc:hover{border-color:#13a88a;background:#f0faf8;color:#07836b;transform:translateY(-1px)}
    .ai-row{display:flex;align-items:flex-end;gap:10px;width:100%}
    .ai-row.row-user{justify-content:flex-end}
    .ai-row.row-ai{justify-content:flex-start}
    .ai-avatar{display:grid;place-items:center;width:30px;height:30px;border-radius:10px;flex-shrink:0}
    .av-ai{background:linear-gradient(135deg,#13a88a,#0e7d69);color:#fff;box-shadow:0 3px 8px #13a88a28}
    .av-user{background:#14213d;color:#f7f4ec;box-shadow:0 3px 8px #14213d20}
    .ai-bubble{padding:12px 16px;border-radius:18px;font-size:14px;line-height:1.65;word-break:break-word;max-width:min(680px,calc(100% - 44px))}
    .ai-bubble p{margin:0 0 8px 0}
    .ai-bubble p:last-child{margin-bottom:0}
    .ai-bubble ul{margin:4px 0 10px 0;padding-left:20px}
    .ai-bubble ul:last-child{margin-bottom:0}
    .ai-bubble li{margin-bottom:4px}
    .ai-bubble strong{font-weight:700;color:inherit}
    .bbl-ai{background:#fff;color:#1e2d40;border:1px solid #e4dfd3;border-radius:18px 18px 18px 5px;box-shadow:0 2px 10px #14213d0a}
    .bbl-user{background:linear-gradient(135deg,#c91544,#a81239);color:#fff;border-radius:18px 18px 5px 18px;white-space:pre-wrap;box-shadow:0 4px 14px #c9154428}
    .bbl-typing{display:flex;align-items:center;gap:5px;padding:14px 18px}
    .dot{width:7px;height:7px;border-radius:50%;background:#9ab0c0;animation:bounce 1.3s infinite ease-in-out}
    .dot:nth-child(2){animation-delay:.18s}
    .dot:nth-child(3){animation-delay:.36s}
    @keyframes bounce{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-6px)}}
    .scroll-anchor{height:4px;flex-shrink:0}
    .ai-input-zone{padding:10px 18px 12px;background:rgba(255,255,255,.94);backdrop-filter:blur(12px);border-top:1px solid #e2e8f0;flex-shrink:0;z-index:5}
    .ai-input-wrap{max-width:820px;margin:0 auto}
    .ai-input-box{display:flex;align-items:flex-end;gap:10px;padding:9px 10px 9px 16px;border:1.5px solid #dad4c8;border-radius:16px;background:#fff;box-shadow:0 4px 16px #14213d0c;transition:border-color .15s,box-shadow .15s}
    .ai-input-box:focus-within{border-color:#13a88a;box-shadow:0 0 0 3px #13a88a1c,0 4px 18px #14213d10}
    .ai-input-box textarea{flex:1;border:0;background:none;resize:none;outline:none;font:14px/1.5 'DM Sans',sans-serif;color:#14213d;max-height:120px;min-height:24px;overflow-y:auto;padding:6px 0}
    .ai-input-box textarea:focus{outline:none;box-shadow:none}
    .ai-input-box textarea::placeholder{color:#a8a196}
    .ai-input-box textarea:disabled{opacity:.5}
    .ai-send-btn{display:grid;place-items:center;width:38px;height:38px;border-radius:11px;border:0;background:#c91544;color:#fff;cursor:pointer;flex-shrink:0;transition:background .15s,transform .12s,box-shadow .15s}
    .ai-send-btn:hover:not(:disabled){background:#a81239;transform:translateY(-1px);box-shadow:0 4px 12px #c9154436}
    .ai-send-btn:disabled{background:#ddd8ce;cursor:not-allowed}
    .ai-attach-btn{display:grid;place-items:center;width:36px;height:36px;border-radius:10px;border:1px solid #e4dfd3;background:#faf8f3;color:#526074;cursor:pointer;flex-shrink:0;transition:background .15s,border-color .15s,color .15s}
    .ai-attach-btn:hover:not(:disabled){background:#f0faf8;border-color:#13a88a;color:#0e7d69}
    .ai-attach-btn:disabled{opacity:.45;cursor:not-allowed}
    .ai-img-preview-row{display:flex;align-items:center;margin-bottom:8px}
    .ai-img-chip{display:inline-flex;align-items:center;gap:8px;padding:5px 8px 5px 5px;border:1px solid #dad4c8;border-radius:12px;background:#fff;box-shadow:0 2px 8px #14213d0a;max-width:100%}
    .ai-img-chip img{width:40px;height:40px;object-fit:cover;border-radius:8px;flex-shrink:0}
    .ai-img-chip-name{font-size:12px;color:#14213d;font-weight:500;max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .ai-img-chip-del{display:grid;place-items:center;width:22px;height:22px;border:0;border-radius:99px;background:#f0ece3;color:#526074;font-size:15px;line-height:1;cursor:pointer;transition:background .12s,color .12s}
    .ai-img-chip-del:hover{background:#fdeef2;color:#c91544}
    .ai-img-error{margin:0 0 6px;color:#c91544;font-size:12px;font-weight:500}
    .ai-msg-img{display:block;max-width:min(320px,100%);max-height:240px;object-fit:cover;border-radius:12px;margin-bottom:8px;border:1px solid rgba(255,255,255,.25)}
    .ai-bubble .ai-msg-img:last-child,.ai-bubble .ai-msg-pdf:last-child{margin-bottom:0}
    .ai-msg-pdf{display:inline-flex;align-items:center;gap:8px;padding:7px 10px;border-radius:10px;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.28);margin-bottom:8px;max-width:100%}
    .ai-pdf-badge{display:inline-grid;place-items:center;padding:4px 7px;border-radius:7px;background:#c91544;color:#fff;font:700 10px 'DM Mono';letter-spacing:.05em;flex-shrink:0}
    .bbl-user .ai-pdf-badge{background:#fff;color:#c91544}
    .ai-pdf-name{font-size:12.5px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:240px}
    .ai-disclaimer{margin:6px 0 0;text-align:center;color:#9a928a;font-size:10.5px;line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .sb-overlay{position:absolute;inset:0;z-index:50;background:#14213d55;backdrop-filter:blur(2px)}
    @media(max-width:900px){.ai-menu-btn{display:grid}.ai-sidebar{position:absolute;left:0;top:0;bottom:0;width:270px;z-index:60;transform:translateX(-100%);box-shadow:4px 0 24px #14213d22}.ai-sidebar.sb-open{transform:translateX(0)}}
    @media(min-width:901px){.sb-overlay{display:none!important}}
    @media(max-height:620px){.ai-topbar{height:44px}.ai-topbar-sub,.sb-privacy-note{display:none}.ai-messages{padding:14px 16px 12px}.ai-input-zone{padding:8px 14px 8px}.ai-disclaimer{display:none}}
    @media(max-width:520px){.ai-input-zone{padding:8px 10px 10px}.ai-messages{padding:14px 12px 12px}.ai-topbar-sub{display:none}.welcome-chips{gap:6px}.wc{font-size:11px;padding:7px 10px}.ai-welcome h2{font-size:19px}}
  `],
})
export class AssistantComponent implements OnInit, OnDestroy, AfterViewChecked {
  @ViewChild('messagesEl') messagesEl!: ElementRef<HTMLDivElement>;
  @ViewChild('scrollAnchor') scrollAnchor!: ElementRef<HTMLDivElement>;
  @ViewChild('inputEl') inputEl!: ElementRef<HTMLTextAreaElement>;
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  input = ''; pending = false; sidebarOpen = false;
  pendingImage: AiImageAttachment | null = null;
  imageError = '';
  messages: AiChatMessage[] = [];
  conversations: AiConversation[] = [];
  activeConvId = '';
  private http = inject(HttpClient); public lang = inject(LanguageService);
  private sanitizer = inject(DomSanitizer);
  private shouldScroll = false;

  constructor() { this.loadConversations(); }

  ngOnInit() {
    document.documentElement.classList.add('assistant-route');
  }

  ngOnDestroy() {
    document.documentElement.classList.remove('assistant-route');
  }

  formatContent(content: string): SafeHtml {
    const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const lines = escapeHtml(content).split('\n');
    const html: string[] = [];
    let inList = false;
    const closeList = () => { if (inList) { html.push('</ul>'); inList = false; } };
    for (const rawLine of lines) {
      const line = rawLine.trim();
      const bulletMatch = line.match(/^[*-]\s+(.*)$/);
      if (bulletMatch) {
        if (!inList) { html.push('<ul>'); inList = true; }
        html.push(`<li>${this.applyInlineFormatting(bulletMatch[1])}</li>`);
        continue;
      }
      closeList();
      if (!line) { html.push('<br>'); continue; }
      html.push(`<p>${this.applyInlineFormatting(line)}</p>`);
    }
    closeList();
    return this.sanitizer.bypassSecurityTrustHtml(html.join(''));
  }

  private applyInlineFormatting(text: string): string {
    return text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  }

  ngAfterViewChecked() {
    if (this.shouldScroll && this.messagesEl?.nativeElement) {
      const el = this.messagesEl.nativeElement;
      el.scrollTop = el.scrollHeight;
      this.shouldScroll = false;
    }
  }

  private loadConversations() {
    try { const raw = localStorage.getItem('ll_ai_convs'); this.conversations = raw ? JSON.parse(raw) : []; this.conversations.sort((a, b) => b.updatedAt - a.updatedAt); } catch { this.conversations = []; }
  }
  private saveConversations() {
    const withPreviews = this.conversations.map(c => ({
      ...c,
      messages: c.messages.map(m => ({
        role: m.role,
        content: m.content,
        ...(m.image ? {
          image: {
            mimeType: m.image.mimeType,
            name: m.image.name,
            data: '',
            ...(m.image.mimeType !== 'application/pdf' && m.image.previewUrl && m.image.previewUrl.length < 350_000
              ? { previewUrl: m.image.previewUrl }
              : {}),
          },
        } : {}),
      })),
    }));
    try {
      localStorage.setItem('ll_ai_convs', JSON.stringify(withPreviews));
    } catch {
      // Fallback if localStorage quota is tight: keep lightweight PDF/IMG badge metadata only
      try {
        const metaOnly = this.conversations.map(c => ({
          ...c,
          messages: c.messages.map(m => ({
            role: m.role,
            content: m.content,
            ...(m.image ? { image: { mimeType: m.image.mimeType, name: m.image.name, data: '' } } : {}),
          })),
        }));
        localStorage.setItem('ll_ai_convs', JSON.stringify(metaOnly));
      } catch {}
    }
  }

  newChat() { this.activeConvId = ''; this.messages = []; this.input = ''; this.clearImage(); this.sidebarOpen = false; setTimeout(() => this.inputEl?.nativeElement.focus(), 80); }
  openConv(c: AiConversation) { this.activeConvId = c.id; this.messages = [...c.messages]; this.clearImage(); this.sidebarOpen = false; this.shouldScroll = true; }
  deleteConv(id: string, e: Event) { e.stopPropagation(); this.conversations = this.conversations.filter(c => c.id !== id); this.saveConversations(); if (this.activeConvId === id) { this.activeConvId = ''; this.messages = []; } }

  private persistCurrentConv() {
    if (!this.messages.length) return;
    const firstUser = this.messages.find(m => m.role === 'user');
    const userFirst = (firstUser?.content || (firstUser?.image ? 'Image consultation' : 'Conversation')).trim();
    const title = userFirst.length > 40 ? userFirst.slice(0, 37) + '\u2026' : userFirst;
    if (this.activeConvId) {
      const idx = this.conversations.findIndex(c => c.id === this.activeConvId);
      if (idx >= 0) { this.conversations[idx].messages = [...this.messages]; this.conversations[idx].updatedAt = Date.now(); }
    } else {
      this.activeConvId = Date.now().toString(36) + Math.random().toString(36).slice(2);
      this.conversations.unshift({ id: this.activeConvId, title, messages: [...this.messages], updatedAt: Date.now() });
    }
    this.conversations.sort((a, b) => b.updatedAt - a.updatedAt);
    this.saveConversations();
  }

  quickAsk(text: string) { this.input = text; this.send(); }
  onKey(e: KeyboardEvent) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); this.send(); } }
  autoResize(e: Event) { const el = e.target as HTMLTextAreaElement; el.style.height = 'auto'; el.style.height = Math.min(el.scrollHeight, 120) + 'px'; }

  clearImage() {
    this.pendingImage = null;
    this.imageError = '';
    if (this.fileInput?.nativeElement) this.fileInput.nativeElement.value = '';
  }

  onImageSelected(e: Event) {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) void this.processImageFile(file);
  }

  onPaste(e: ClipboardEvent) {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.startsWith('image/')) {
        const file = items[i].getAsFile();
        if (file) { e.preventDefault(); void this.processImageFile(file); return; }
      }
    }
  }

  private async processImageFile(file: File) {
    this.imageError = '';
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf'];
    if (!isPdf && !allowed.includes(file.type)) {
      this.imageError = 'Only JPG, PNG, WebP, GIF images or PDF medical reports are supported.';
      return;
    }
    const maxSize = isPdf ? 6 * 1024 * 1024 : 15 * 1024 * 1024;
    if (file.size > maxSize) {
      this.imageError = isPdf ? 'PDF is too large (max 6 MB).' : 'Image is too large (max 15 MB).';
      return;
    }
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('read_failed'));
        reader.readAsDataURL(file);
      });
      if (isPdf) {
        const comma = dataUrl.indexOf(',');
        const base64 = dataUrl.slice(comma + 1);
        this.pendingImage = { mimeType: 'application/pdf', data: base64, name: file.name || 'Medical Report.pdf' };
        return;
      }
      const finalDataUrl = await this.compressIfNeeded(dataUrl, file.type, file.size);
      const comma = finalDataUrl.indexOf(',');
      const mimeMatch = finalDataUrl.slice(0, comma).match(/^data:([^;]+);base64$/);
      const mimeType = mimeMatch?.[1] || file.type;
      const base64 = finalDataUrl.slice(comma + 1);
      this.pendingImage = { mimeType, data: base64, previewUrl: finalDataUrl, name: file.name || 'image.jpg' };
    } catch {
      this.imageError = 'Could not read file. Please try another image or PDF.';
    }
  }

  private compressIfNeeded(dataUrl: string, mimeType: string, size: number): Promise<string> {
    if (mimeType === 'image/gif' || size <= 1_200_000) return Promise.resolve(dataUrl);
    return new Promise(resolve => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 1600;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) { resolve(dataUrl); return; }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    });
  }

  send() {
    const content = this.input.trim();
    const attached = this.pendingImage;
    if ((!content && !attached) || this.pending) return;
    const userMsg: AiChatMessage = attached ? { role: 'user', content, image: attached } : { role: 'user', content };
    this.messages = [...this.messages, userMsg];
    this.input = '';
    this.clearImage();
    if (this.inputEl) { const el = this.inputEl.nativeElement; el.style.height = 'auto'; }
    this.pending = true; this.shouldScroll = true;
    const payloadMessages = this.messages.map(m => ({
      role: m.role,
      content: m.content || (m.image?.mimeType === 'application/pdf' ? `[Attached PDF: ${m.image.name || 'report.pdf'}]` : m.image ? `[Attached image: ${m.image.name || 'image'}]` : ''),
      ...(m.image?.data ? { image: { mimeType: m.image.mimeType, data: m.image.data } } : {}),
    }));
    this.http.post<{ message: string }>('/api/openai/health-assistant', { messages: payloadMessages }).subscribe({
      next: result => { this.messages = [...this.messages, { role: 'assistant', content: result.message }]; this.pending = false; this.shouldScroll = true; this.persistCurrentConv(); },
      error: () => { this.messages = [...this.messages, { role: 'assistant', content: this.lang.t('aiErrorMessage') }]; this.pending = false; this.shouldScroll = true; this.persistCurrentConv(); },
    });
  }
}

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <section class="page-heading"><div><p class="eyebrow">{{ lang.t('hospEyebrow') }}</p><h1>{{ lang.t('hospH1') }}</h1><p>{{ lang.t('hospLead') }}</p></div><div class="heading-note"><span class="status-dot"></span>{{ offline.online() ? lang.t('hospLiveNote') : lang.t('hospCacheNote') }}</div></section>
    <div class="tool-row"><label class="search-field"><span>{{ lang.t('hospSearchLabel') }}</span><input [(ngModel)]="search" type="search" [placeholder]="lang.t('hospSearchPlaceholder')"></label><button type="button" class="button secondary small" (click)="load()">{{ lang.t('hospRefreshBtn') }}</button></div>
    <div *ngIf="loading" class="status loading-state"><span class="skeleton"></span><span class="skeleton"></span><span class="skeleton"></span></div>
    <div *ngIf="error" class="status error">{{ lang.t('hospLoadError') }} <button type="button" (click)="load()">{{ lang.t('tryAgain') }}</button></div>
    <div *ngIf="!loading && !error && !filteredHospitals.length" class="empty"><strong>{{ lang.t('hospEmptyTitle') }}</strong><span>{{ lang.t('hospEmptyDesc') }}</span></div>
    <section class="hospital-list"><article class="hospital-card" *ngFor="let hospital of filteredHospitals"><div class="facility-top"><div><span class="facility-type">{{ hospital.kind }}</span><h2>{{ hospital.name }}</h2><p>{{ hospital.address }} · {{ hospital.area }} · {{ hospital.city }}</p></div><span class="capacity" [class.ready]="hospital.available"><span class="capacity-dot"></span>{{ hospital.capacityLabel }}</span></div><div class="facility-meta"><span><b>{{ lang.t('hospLastReported') }}</b>{{ freshness(hospital.availabilityUpdatedAt) }}</span><span><b>{{ lang.t('hospEmergencyDesk') }}</b>{{ hospital.emergencyPhone || hospital.phone || lang.t('hospContactFacility') }}</span><span><b>{{ lang.t('hospBedCapacity') }}</b>{{ hospital.bedsAvailable === undefined ? lang.t('hospNotReported') : hospital.bedsAvailable + ' ' + lang.t('hospAvailableSuffix') }}</span><span><b>{{ lang.t('hospOxygen') }}</b>{{ hospital.oxygenAvailable === undefined ? lang.t('hospNotReported') : hospital.oxygenAvailable ? lang.t('hospAvailableSuffix') : lang.t('hospCheckBeforeTravel') }}</span></div><div class="facility-actions"><a class="button secondary small" [href]="mapsUrl(hospital)" target="_blank" rel="noopener">{{ lang.t('hospGetDirections') }}</a><a class="button secondary small" *ngIf="hospital.phone" [href]="'tel:' + hospital.phone">{{ lang.t('hospCallDesk') }}</a><ng-container *ngIf="authSignedIn()"><button type="button" class="button small" *ngIf="!hospital.available" (click)="updateAvailability(hospital)" [disabled]="savingId === hospital.id">{{ savingId === hospital.id ? lang.t('savingLabel') : lang.t('hospMarkAvailable') }}</button></ng-container></div></article></section>
  `,
  styles: [`.page-heading{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;max-width:1080px;margin:0 auto 30px}.page-heading h1{margin:15px 0 12px;max-width:700px;font:700 clamp(42px,6vw,70px)/.95 'Space Grotesk';letter-spacing:-.07em}.page-heading>div:first-child>p:last-child{margin:0;color:#778195;line-height:1.7}.heading-note{display:flex;align-items:center;gap:8px;padding:10px 12px;border:1px solid #ded8ca;border-radius:10px;background:#fbfaf6;color:#69748a;font:500 10px 'DM Mono';white-space:nowrap}.status-dot,.capacity-dot{display:inline-block;width:7px;height:7px;border-radius:50%;background:#13a88a}.tool-row{display:flex;justify-content:space-between;align-items:flex-end;gap:15px;max-width:1080px;margin:0 auto 18px}.search-field,.inline-form label{display:grid;gap:7px;color:#69748a;font-size:11px;font-weight:700}.search-field input,.inline-form input{width:min(430px,70vw);padding:12px 14px;border:1px solid #ded8ca;border-radius:10px;background:#fbfaf6;color:#14213d;outline:none}.search-field input:focus,.inline-form input:focus{border-color:#13a88a}.button{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:0;border-radius:10px;padding:13px 18px;background:#14213d;color:#fff;font-size:12px;font-weight:700;cursor:pointer}.button.secondary{border:1px solid #ded8ca;background:#fbfaf6;color:#14213d}.button.primary{background:#c91544}.button.quiet{border:1px dashed #c9154466;background:#c9154408;color:#c91544}.button.small{padding:10px 12px;font-size:11px}.button:disabled{opacity:.55;cursor:wait}.active-button{background:#c91544}.status,.empty{padding:28px;border:1px solid #e4dfd3;border-radius:18px;background:#fbfaf6;color:#778195;max-width:1080px;margin:0 auto}.status.error{color:#c91544}.status button{border:0;background:none;color:#c91544;font-weight:700;text-decoration:underline;cursor:pointer}.loading-state{display:grid;gap:12px}.skeleton{display:block;width:60%;height:12px;border-radius:5px;background:#ece8df;animation:skeleton 1.4s ease-in-out infinite}.empty{display:grid;gap:7px}.empty strong{color:#14213d}.hospital-list{display:grid;grid-template-columns:repeat(2,1fr);gap:14px;max-width:1080px;margin:0 auto}.hospital-card{padding:21px;border:1px solid #ded8ca;border-radius:18px;background:#fbfaf6}.facility-top{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}.facility-type{color:#c91544;font:500 10px 'DM Mono';letter-spacing:.1em;text-transform:uppercase}.hospital-card h2{margin:8px 0 7px;font:600 21px 'Space Grotesk';letter-spacing:-.04em}.hospital-card p{margin:0;color:#778195;font-size:12px;line-height:1.55}.capacity{display:flex;align-items:center;gap:6px;padding:7px 8px;border-radius:99px;background:#c9154410;color:#b3143f;font-size:10px;white-space:nowrap}.capacity.ready{background:#13a88a10;color:#08765f}.capacity.ready .capacity-dot{background:#13a88a}.capacity-dot{background:#c91544}.facility-meta{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:22px 0;padding:14px 0;border-top:1px solid #e4dfd3;border-bottom:1px solid #e4dfd3;color:#69748a;font-size:11px}.facility-meta b{display:block;margin-bottom:4px;color:#14213d;font-size:10px}.facility-actions{display:flex;flex-wrap:wrap;gap:8px}.suggest-card{display:flex;align-items:flex-end;justify-content:space-between;gap:25px;max-width:1080px;margin:42px auto 0;padding:24px;border-radius:18px;background:#e8e4db}.suggest-card h2{margin:8px 0;font:600 23px 'Space Grotesk'}.suggest-card p:not(.eyebrow):not(.form-message){margin:0;color:#727b8d;font-size:12px}.inline-form{display:flex;align-items:flex-end;gap:9px;flex-wrap:wrap}.inline-form input{width:145px}.form-message{margin:0;color:#08765f;font-size:12px}@media(max-width:760px){.page-heading{display:block}.heading-note{display:inline-flex;margin-top:18px}.tool-row{display:block}.tool-row .button{margin-top:14px}.search-field input{width:100%}.hospital-list{grid-template-columns:1fr}.suggest-card{display:block}.inline-form{margin-top:20px}.inline-form input{width:100%}.inline-form label{flex:1;min-width:120px}}`],
})
export class HospitalsComponent {
  hospitals: Hospital[] = []; search = ''; loading = true; error = false; savingId = ''; message = '';
  private http = inject(HttpClient); public offline = inject(OfflineService); public lang = inject(LanguageService);
  authLoaded = () => authState.loaded();
  authSignedIn = () => authState.signedIn();
  constructor() { this.load(); }
  get filteredHospitals() { const query = this.search.trim().toLowerCase(); return query ? this.hospitals.filter(h => `${h.name} ${h.city} ${h.address}`.toLowerCase().includes(query)) : this.hospitals; }
  private normalize(value: unknown): Hospital[] {
    return listFrom(value, 'hospitals').map((item) => {
      const row = (item || {}) as Record<string, unknown>;
      const beds = row['bedsAvailable'] === null || row['bedsAvailable'] === undefined ? undefined : Number(row['bedsAvailable']);
      const oxygen = row['oxygenAvailable'] === null || row['oxygenAvailable'] === undefined ? undefined : Boolean(row['oxygenAvailable']);
      const available = (beds !== undefined && beds > 0) || oxygen === true;
      return { id: text(row['id']), name: text(row['name'], this.lang.t('hospDefaultName')), kind: text(row['kind'], this.lang.t('hospDefaultName')), city: text(row['city'], this.lang.t('hospDefaultCity')), area: text(row['area']), address: text(row['address'], this.lang.t('hospDefaultAddress')), phone: text(row['phone']), emergencyPhone: text(row['emergencyPhone'], text(row['emergency_phone'])), mapsQuery: text(row['mapsQuery'], `${text(row['name'], this.lang.t('hospDefaultName'))}, ${text(row['address'])}, ${text(row['city'], this.lang.t('hospDefaultCity'))}`), services: text(row['services']), bedsAvailable: beds, oxygenAvailable: oxygen, available, capacityLabel: beds === undefined && oxygen === undefined ? this.lang.t('hospCapacityNotReported') : available ? this.lang.t('hospCapacityAvailable') : this.lang.t('hospCapacityLimited'), availabilityUpdatedAt: text(row['availabilityUpdatedAt'], ''), verified: Boolean(row['verified']) };
    });
  }
  load() { this.loading = true; this.error = false; this.http.get<unknown>('/api/hospitals').subscribe({ next: value => { this.hospitals = this.normalize(value); this.loading = false; }, error: () => { this.error = true; this.loading = false; } }); }
  freshness(value: string) { if (!value) return this.lang.t('hospNotReported'); const date = new Date(value); return Number.isNaN(date.getTime()) ? value : date.toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }); }
  mapsUrl(hospital: Hospital) { return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(hospital.mapsQuery || `${hospital.name}, ${hospital.address}, ${hospital.city}`)}`; }
  updateAvailability(hospital: Hospital) {
    if (!this.authSignedIn()) return;
    this.savingId = hospital.id;
    const nextAvailable = !hospital.available;
    this.http.patch<unknown>(`/api/hospitals/${encodeURIComponent(hospital.id)}/availability`, { bedsAvailable: nextAvailable ? Math.max(hospital.bedsAvailable ?? 1, 1) : 0, oxygenAvailable: nextAvailable ? (hospital.oxygenAvailable ?? true) : false }).subscribe({
      next: value => { const updated = this.normalize([value])[0]; if (updated) Object.assign(hospital, updated); this.savingId = ''; },
      error: () => { this.message = this.lang.t('hospUpdateError'); this.savingId = ''; },
    });
  }
}

interface SpeechRecognitionLike { lang: string; interimResults: boolean; maxAlternatives: number; onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onend: (() => void) | null; start: () => void; stop: () => void; }
@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <section class="page-heading"><div><p class="eyebrow">{{ lang.t('elderEyebrow') }}</p><h1>{{ lang.t('elderH1') }}</h1><p>{{ lang.t('elderLead') }}</p></div><div class="urdu-note">{{ lang.t('elderMedNote') }}</div></section>
    <div class="care-banner"><div><span class="eyebrow">{{ lang.t('elderToday') }}</span><strong>{{ progressCount }} {{ lang.t('elderOfWord') }} {{ medicines.length || 0 }} {{ lang.t('elderDosesMarked') }}</strong></div><div class="progress-track"><span [style.width.%]="progressPercent"></span></div></div>
    <div *ngIf="loading" class="status loading-state"><span class="skeleton"></span><span class="skeleton"></span></div>
    <div *ngIf="!loading && !authSignedIn()" class="notice">{{ lang.t('elderSignInNotice') }}</div>
    <div *ngIf="error && !medicines.length" class="status error">{{ lang.t('elderLoadError') }} <button type="button" (click)="load()">{{ lang.t('tryAgain') }}</button></div>
    <div *ngIf="offlineMode && medicines.length" class="notice">{{ lang.t('elderOfflineNotice') }}</div>
    <div *ngIf="!loading && !error && !medicines.length" class="empty"><strong>{{ lang.t('elderEmptyTitle') }}</strong><span>{{ lang.t('elderEmptyDesc') }}</span></div>
    <section class="medicine-layout"><div class="medicine-list"><article class="medicine-card" *ngFor="let medicine of medicines"><div class="dose-time">{{ medicine.scheduleTime || lang.t('elderSetTime') }}</div><div class="dose-main"><h2>{{ medicine.name }}</h2><p>{{ medicine.dosage }}<span *ngIf="medicine.notes"> · {{ medicine.notes }}</span></p><p class="dose-progress" *ngIf="medicine.timesPerDay > 1">{{ medicine.takenToday }} / {{ medicine.timesPerDay }} {{ lang.t('elderDosesTodayLabel') }}</p></div><div class="med-actions"><button type="button" class="taken-button" [class.taken]="medicine.taken" (click)="markTaken(medicine)" [disabled]="medicine.taken || savingId === medicine.id"><span>{{ medicine.taken ? lang.t('elderTakenLabel') : savingId === medicine.id ? lang.t('savingLabel') : (medicine.timesPerDay > 1 ? lang.t('elderMarkTakenDose') : lang.t('elderMarkTaken')) }}</span><small>{{ medicine.taken ? lang.t('elderTakenSmall') : lang.t('elderPendingSmall') }}</small></button><button type="button" class="remove-med-btn" (click)="confirmRemove(medicine)" [title]="lang.t('elderRemoveBtn')"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg></button></div></article></div></section>
    <section class="add-medicine"><div><p class="eyebrow">{{ lang.t('elderBuildPlan') }}</p><h2>{{ lang.t('elderAddReminder') }}</h2><p>{{ lang.t('elderAddReminderDesc') }}</p><p class="auth-hint" *ngIf="!authSignedIn()">{{ lang.t('elderSignInHint') }}</p></div><form class="medicine-form" (ngSubmit)="addMedicine()"><label><span>{{ lang.t('elderMedName') }}</span><input [(ngModel)]="form.name" name="name" required></label><label><span>{{ lang.t('elderDosage') }}</span><input [(ngModel)]="form.dosage" name="dosage" [placeholder]="lang.t('elderDosagePlaceholder')" required></label><label><span>{{ lang.t('elderFrequency') }}</span><select [(ngModel)]="form.frequency" name="frequency"><option>{{ lang.t('elderFreqDaily') }}</option><option>{{ lang.t('elderFreqTwice') }}</option><option>{{ lang.t('elderFreqWeekly') }}</option><option>{{ lang.t('elderFreqAsNeeded') }}</option></select></label><label><span>{{ lang.t('elderTime') }}</span><input [(ngModel)]="form.time" name="time" type="time" required></label><button type="submit" class="button primary" [disabled]="savingNew">{{ savingNew ? lang.t('elderAdding') : lang.t('elderAddReminderBtn') }}</button></form><p class="form-message" *ngIf="message">{{ message }}</p></section>
    <div class="confirm-backdrop" *ngIf="sosConfirm" role="presentation"><section class="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="sos-title"><p class="eyebrow">{{ lang.t('confirmTitle') }}</p><h2 id="sos-title">{{ lang.t('elderSosConfirmTitle') }}</h2><p>{{ lang.t('elderSosConfirmBody') }}</p><div class="dialog-actions"><button type="button" class="button secondary" (click)="sosConfirm=false">{{ lang.t('cancelBtn') }}</button><button type="button" class="sos-button compact" (click)="sendSOS()">{{ lang.t('confirmSosBtn') }}</button></div></section></div>
    <div class="confirm-backdrop" *ngIf="removeTarget" role="presentation"><section class="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="rm-title"><p class="eyebrow">{{ lang.t('confirmTitle') }}</p><h2 id="rm-title">{{ lang.t('elderRemoveConfirmTitle') }}</h2><p>{{ lang.t('elderRemoveConfirmBody') }}</p><div class="dialog-actions"><button type="button" class="button secondary" (click)="removeTarget=null">{{ lang.t('cancelBtn') }}</button><button type="button" class="button primary" [disabled]="deletingId === removeTarget?.id" (click)="deleteMedicine()">{{ deletingId ? lang.t('savingLabel') : lang.t('elderRemoveConfirmBtn') }}</button></div></section></div>
  `,
  styles: [`.page-heading{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;max-width:1080px;margin:0 auto 30px}.page-heading h1{margin:15px 0 12px;max-width:690px;font:700 clamp(42px,6vw,70px)/.95 'Space Grotesk';letter-spacing:-.07em}.page-heading>div:first-child>p:last-child{margin:0;color:#778195;line-height:1.7}.urdu-note{padding:14px 17px;border-radius:14px;background:#d9ebe3;color:#075e52;font:500 14px 'DM Sans';white-space:nowrap}.care-banner{max-width:1080px;margin:0 auto 18px;padding:18px 20px;border-radius:16px;background:#14213d;color:#f7f4ec;display:flex;align-items:center;gap:28px}.care-banner .eyebrow{color:#d6bd7d}.care-banner strong{display:block;margin-top:6px;font:600 17px 'Space Grotesk'}.progress-track{height:8px;flex:1;overflow:hidden;border-radius:99px;background:#ffffff1c}.progress-track span{display:block;height:100%;border-radius:99px;background:#d6bd7d;transition:width .25s}.status,.empty{padding:28px;border:1px solid #e4dfd3;border-radius:18px;background:#fbfaf6;color:#778195;max-width:1080px;margin:0 auto}.status.error{color:#c91544}.status button{border:0;background:none;color:#c91544;font-weight:700;text-decoration:underline;cursor:pointer}.loading-state{display:grid;gap:12px}.skeleton{display:block;width:62%;height:12px;border-radius:5px;background:#ece8df;animation:skeleton 1.4s ease-in-out infinite}.notice{max-width:1080px;margin:0 auto 13px;padding:12px 15px;border-radius:10px;background:#efa90018;color:#795300;font-size:12px}.empty{display:grid;gap:7px}.empty strong{color:#14213d}.medicine-layout{display:grid;grid-template-columns:1fr;gap:16px;max-width:1080px;margin:0 auto}.medicine-list{display:grid;gap:10px;align-content:start}.medicine-card{display:flex;align-items:center;gap:15px;padding:16px;border:1px solid #ded8ca;border-radius:15px;background:#fbfaf6}.dose-time{min-width:66px;color:#c91544;font:500 13px 'DM Mono'}.dose-main{flex:1;min-width:0}.dose-main h2{margin:0;font:600 18px 'Space Grotesk'}.dose-main p{margin:5px 0 0;color:#778195;font-size:12px}.dose-progress{margin:6px 0 0!important;color:#08765f!important;font-size:11px!important;font-weight:700}.med-actions{display:flex;align-items:center;gap:7px}.taken-button{display:grid;gap:3px;border:1px solid #13a88a55;border-radius:10px;padding:9px 11px;background:#13a88a0c;color:#08765f;font-size:11px;font-weight:700;cursor:pointer}.taken-button small{font-size:10px;font-weight:500}.taken-button.taken{border-color:#13a88a;background:#13a88a;color:#fff}.taken-button:disabled{cursor:default}.remove-med-btn{display:grid;place-items:center;width:30px;height:30px;border:1px solid #ded8ca;border-radius:8px;background:transparent;color:#b0a99f;cursor:pointer;transition:border-color .15s,color .15s,background .15s}.remove-med-btn:hover{border-color:#c91544;color:#c91544;background:#c9154410}.sos-card{padding:22px;border-radius:18px;background:#f3ddd9;color:#8f1e39}.sos-header{display:flex;justify-content:space-between}.sos-status{padding:5px 7px;border-radius:99px;background:#fff5f0;font:500 10px 'DM Mono'}.sos-card h2{margin:28px 0 8px;font:600 26px 'Space Grotesk';letter-spacing:-.05em}.sos-card p{font-size:12px;line-height:1.6;opacity:.82}.sos-button{border:0;border-radius:10px;padding:12px 13px;background:#8f1e39;color:#fff;font-size:11px;font-weight:700;cursor:pointer}.sos-card .full{width:100%;margin-top:9px}.urdu-help{font-family:'DM Sans';text-align:right}.button{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:0;border-radius:10px;padding:13px 18px;font-size:12px;font-weight:700;cursor:pointer}.button.primary{background:#c91544;color:#fff}.button.secondary{border:1px solid #ded8ca;background:#fbfaf6;color:#14213d}.add-medicine{display:grid;grid-template-columns:.7fr 1.3fr;gap:22px;align-items:end;max-width:1080px;margin:40px auto 0;padding:24px;border-radius:18px;background:#e8e4db}.add-medicine h2{margin:8px 0;font:600 24px 'Space Grotesk'}.add-medicine p:not(.eyebrow):not(.form-message):not(.auth-hint){margin:0;color:#727b8d;font-size:12px;line-height:1.5}.auth-hint{margin:12px 0 0!important;color:#8f1e39!important;font-size:11px!important;font-weight:700}.medicine-form{display:flex;gap:9px;align-items:flex-end;flex-wrap:wrap}.medicine-form label{display:grid;gap:7px;flex:1;min-width:100px;color:#69748a;font-size:10px;font-weight:700}.medicine-form input,.medicine-form select{width:100%;padding:11px 10px;border:1px solid #ded8ca;border-radius:9px;background:#fbfaf6;color:#14213d;font:inherit;box-sizing:border-box}.medicine-form input:focus,.medicine-form select:focus{border-color:#c91544;outline:none;box-shadow:0 0 0 3px rgba(201,21,68,.08)}.medicine-form select{-webkit-appearance:none;appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%2369748a' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 10px center;background-color:#fbfaf6;padding-right:30px;cursor:pointer}.medicine-form input[type=time]{cursor:text;font-variant-numeric:tabular-nums}.form-message{grid-column:2;margin:0;color:#08765f;font-size:12px}.confirm-backdrop{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:20px;background:#14213d66}.confirm-dialog{width:min(430px,100%);padding:26px;border-radius:18px;background:#fbfaf6;box-shadow:0 24px 80px #14213d33}.confirm-dialog h2{margin:10px 0;font:600 28px 'Space Grotesk'}.confirm-dialog p:not(.eyebrow){color:#778195;font-size:13px;line-height:1.6}.dialog-actions{display:flex;justify-content:flex-end;gap:9px;margin-top:22px}.compact{padding:11px 13px}@media(max-width:800px){.page-heading{display:block}.urdu-note{display:inline-block;margin-top:18px}.care-banner{display:block}.progress-track{margin-top:16px}.medicine-layout{grid-template-columns:1fr}.add-medicine{display:block}.medicine-form{margin-top:20px}.form-message{margin-top:12px}}@media(max-width:520px){.medicine-card{align-items:flex-start;flex-wrap:wrap}.taken-button{margin-left:auto}.dose-main{min-width:calc(100% - 90px)}}`],
})
export class ElderCareComponent {
  medicines: Medicine[] = []; loading = true; error = false; offlineMode = false; listening = false; sosConfirm = false; savingId = ''; savingNew = false; message = ''; removeTarget: Medicine | null = null; deletingId = '';
  form = { name: '', dosage: '', frequency: 'Daily', time: '', notes: '' };
  private http = inject(HttpClient); private offline = inject(OfflineService); public lang = inject(LanguageService);
  authLoaded = () => authState.loaded();
  authSignedIn = () => authState.signedIn();
  constructor() {
    this.offlineMode = !this.offline.online();
    effect(() => {
      if (!authState.loaded()) return;
      if (authState.signedIn()) this.load();
      else { this.loading = false; this.error = false; }
    });
  }
  get progressCount() { return this.medicines.filter(m => m.taken).length; }
  get progressPercent() { return this.medicines.length ? Math.round(this.progressCount / this.medicines.length * 100) : 0; }
  private normalize(value: unknown): Medicine[] {
    return listFrom(value, 'medicines').map((item) => {
      const row = (item || {}) as Record<string, unknown>;
      const lastTakenAt = text(row['lastTakenAt'], text(row['last_taken_at']));
      const frequency = text(row['frequency'], this.lang.t('elderFreqDaily'));
      const timesPerDay = timesPerDayForFrequency(frequency);
      const takenToday = Number(row['takenToday'] ?? row['taken_today'] ?? 0);
      return { id: text(row['id']), name: text(row['name'], this.lang.t('elderMedName')), dosage: text(row['dosage'], this.lang.t('elderDosagePlaceholder')), frequency, scheduleTime: text(row['scheduleTime'], text(row['scheduledTime'])), notes: text(row['notes']), active: row['active'] === undefined ? true : Boolean(row['active']), lastTakenAt, takenCount: Number(row['takenCount'] || 0), takenToday, timesPerDay, taken: takenToday >= timesPerDay };
    });
  }
  load() {
    if (!authState.signedIn()) { this.loading = false; this.error = false; return; }
    this.loading = true; this.error = false;
    this.http.get<unknown>('/api/elder/medicines').subscribe({
      next: value => { this.medicines = this.normalize(value); this.offline.cacheMedicines(this.medicines); this.loading = false; this.offlineMode = false; },
      error: () => { this.medicines = this.offline.cachedMedicines(); this.offlineMode = true; this.error = this.medicines.length === 0; this.loading = false; },
    });
  }
  addMedicine() {
    if (!this.form.name.trim() || !this.form.dosage.trim() || !this.form.time || !authState.signedIn()) { this.message = authState.signedIn() ? this.lang.t('elderValidationMsg') : this.lang.t('elderSignInSaveMsg'); return; }
    this.savingNew = true; this.message = '';
    this.http.post<unknown>('/api/elder/medicines', { name: this.form.name.trim(), dosage: this.form.dosage.trim(), frequency: this.form.frequency, scheduleTime: this.form.time, notes: this.form.notes.trim() }).subscribe({
      next: value => { const added = this.normalize([value])[0]; if (added) this.medicines = [...this.medicines, added]; this.offline.cacheMedicines(this.medicines); this.form = { name: '', dosage: '', frequency: 'Daily', time: '', notes: '' }; this.savingNew = false; },
      error: () => { this.message = this.lang.t('elderSaveError'); this.savingNew = false; },
    });
  }
  markTaken(medicine: Medicine) {
    if (!authState.signedIn()) { this.message = this.lang.t('elderSignInTakenMsg'); return; }
    if (medicine.taken) return;
    this.savingId = medicine.id;
    this.http.post<unknown>(`/api/elder/medicines/${encodeURIComponent(medicine.id)}/taken`, {}).subscribe({
      next: value => { const updated = this.normalize([value])[0]; if (updated) Object.assign(medicine, updated); else medicine.taken = true; this.offline.cacheMedicines(this.medicines); this.savingId = ''; },
      error: () => { this.message = this.lang.t('elderTakenError'); this.savingId = ''; },
    });
  }
  startVoiceSOS() {
    if (!authState.signedIn()) { this.message = this.lang.t('familySignInSosMsg'); return; }
    const SpeechCtor = (window as unknown as Record<string, unknown>)['SpeechRecognition'] || (window as unknown as Record<string, unknown>)['webkitSpeechRecognition'];
    if (typeof SpeechCtor !== 'function') { this.sosConfirm = true; return; }
    const recognition = new (SpeechCtor as new () => SpeechRecognitionLike)();
    recognition.lang = 'en-PK'; recognition.interimResults = false; recognition.maxAlternatives = 1; this.listening = true;
    recognition.onresult = event => { const spoken = event.results[0]?.[0]?.transcript || ''; this.listening = false; if (/sos|help|emergency|مدد/i.test(spoken)) this.sosConfirm = true; else this.message = this.lang.t('elderNoSosPhrase'); };
    recognition.onend = () => { this.listening = false; };
    recognition.start();
  }
  confirmRemove(medicine: Medicine) { this.removeTarget = medicine; }
  deleteMedicine() {
    if (!this.removeTarget) return;
    const target = this.removeTarget;
    this.deletingId = target.id;
    this.http.delete(`/api/elder/medicines/${encodeURIComponent(target.id)}`).subscribe({
      next: () => { this.medicines = this.medicines.filter(m => m.id !== target.id); this.offline.cacheMedicines(this.medicines); this.removeTarget = null; this.deletingId = ''; },
      error: () => { this.message = this.lang.t('elderSaveError'); this.removeTarget = null; this.deletingId = ''; },
    });
  }
  confirmSOS() { if (!authState.signedIn()) { this.message = this.lang.t('familySignInSendSos'); return; } this.sosConfirm = true; }
  sendSOS() {
    const send = (latitude: number | null = null, longitude: number | null = null) => this.http.post<unknown>('/api/family/sos', { latitude, longitude, shareLocation: false }).subscribe({ next: () => { this.sosConfirm = false; this.message = this.lang.t('familySosSent'); }, error: () => { this.sosConfirm = false; this.message = this.lang.t('familySosError'); } });
    send();
  }
}
@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <section class="page-heading"><div><p class="eyebrow">{{ lang.t('familyEyebrow') }}</p><h1>{{ lang.t('familyH1') }}</h1><p>{{ lang.t('familyLead') }}</p></div><div class="circle-count"><strong>{{ members.length }}</strong><span>{{ lang.t('familyCircleMembers') }}</span></div></section>
    <div *ngIf="loading" class="status loading-state"><span class="skeleton"></span><span class="skeleton"></span></div><div *ngIf="error" class="status error">{{ lang.t('familyLoadError') }} <button type="button" (click)="load()">{{ lang.t('tryAgain') }}</button></div>
    <div *ngIf="!loading && !authSignedIn()" class="notice">{{ lang.t('familySignInNotice') }}</div>
    <section class="family-layout"><div><div class="section-label"><span class="eyebrow">{{ lang.t('familyYourCircle') }}</span><span>{{ members.length ? lang.t('familyPrivateDefault') : lang.t('familyStartTrusted') }}</span></div><div *ngIf="!members.length && !loading" class="empty"><strong>{{ lang.t('familyEmptyTitle') }}</strong><span>{{ lang.t('familyEmptyDesc') }}</span></div><article class="member-card" *ngFor="let member of members"><div class="initials">{{ initials(member.name) }}</div><div class="member-main"><h2>{{ member.name }}</h2><p>{{ member.relation }}<span *ngIf="member.phone"> · {{ member.phone }}</span></p><span class="member-status">{{ member.status || lang.t('familyReadyAlerts') }}</span></div><div class="member-actions"><button type="button" class="button secondary small" (click)="handoffCall(member)" [disabled]="callingId === member.id">{{ callingId === member.id ? lang.t('familyHandingOff') : lang.t('familyHandoffBtn') }}</button><label class="share-toggle"><input type="checkbox" [checked]="member.locationAllowed" (change)="setMemberSharing(member, $any($event.target).checked)"><span>{{ lang.t('familyAllowLocation') }}</span></label></div></article></div><aside class="family-side"><section class="location-card"><p class="eyebrow">{{ lang.t('familyLocationControls') }}</p><h2>{{ lang.t('familyShareNeeded') }}</h2><p>{{ lang.t('familyLocationDesc') }}</p><label class="big-toggle"><input type="checkbox" [(ngModel)]="locationSharing" name="locationSharing"><span><b>{{ locationSharing ? lang.t('familyLocationOn') : lang.t('familyLocationOff') }}</b><small>{{ locationSharing ? lang.t('familyLocationOnDesc') : lang.t('familyLocationOffDesc') }}</small></span></label><button type="button" class="sos-button full" (click)="openSOS()">{{ lang.t('familySendSos') }}</button></section><section class="alert-card"><p class="eyebrow">{{ lang.t('familyRecentAlerts') }}</p><div *ngIf="!alerts.length" class="alert-empty">{{ lang.t('familyNoAlerts') }}</div><div class="alert-row" *ngFor="let alert of alerts"><span class="alert-mark"></span><div><b>{{ alert.title || lang.t('familyAlertFallback') }}</b><small>{{ alert.createdAt ? (alert.createdAt | date:'medium') : lang.t('familyRecently') }}</small></div></div></section></aside></section>
    <section class="invite-card"><div><p class="eyebrow">{{ lang.t('familyGrowCircle') }}</p><h2>{{ lang.t('familyInviteTitle') }}</h2><p>{{ lang.t('familyInviteDesc') }}</p><p class="auth-hint" *ngIf="!authSignedIn()">{{ lang.t('familySignInActions') }}</p></div><form class="invite-form" (ngSubmit)="invite()"><label><span>{{ lang.t('familyNameLabel') }}</span><input [(ngModel)]="inviteForm.name" name="inviteName" required></label><label><span>{{ lang.t('familyRelation') }}</span><select [(ngModel)]="inviteForm.relation" name="relation"><option>{{ lang.t('familyRelParent') }}</option><option>{{ lang.t('familyRelSibling') }}</option><option>{{ lang.t('familyRelSpouse') }}</option><option>{{ lang.t('familyRelFriend') }}</option><option>{{ lang.t('familyRelCaregiver') }}</option></select></label><label><span>{{ lang.t('familyEmailLabel') }}</span><input [(ngModel)]="inviteForm.email" name="email" type="email" required [placeholder]="lang.t('familyEmailPlaceholder')"></label><button type="submit" class="button primary" [disabled]="inviting">{{ inviting ? lang.t('familySendingInvite') : lang.t('familySendInviteBtn') }}</button></form><p class="form-message" *ngIf="message">{{ message }}</p></section>
    <div class="confirm-backdrop" *ngIf="sosConfirm" role="presentation"><section class="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="family-sos-title"><p class="eyebrow">{{ lang.t('confirmTitle') }}</p><h2 id="family-sos-title">{{ lang.t('familySosConfirmTitle') }}</h2><p>{{ locationSharing ? lang.t('familySosWithLocation') : lang.t('familySosWithoutLocation') }} {{ lang.t('familyRespondNote') }}</p><div class="dialog-actions"><button type="button" class="button secondary" (click)="sosConfirm=false">{{ lang.t('cancelBtn') }}</button><button type="button" class="sos-button compact" (click)="sendSOS()">{{ lang.t('confirmSosBtn') }}</button></div></section></div>
  `,
  styles: [`.page-heading{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;max-width:1080px;margin:0 auto 30px}.page-heading h1{margin:15px 0 12px;max-width:690px;font:700 clamp(42px,6vw,70px)/.95 'Space Grotesk';letter-spacing:-.07em}.page-heading>div:first-child>p:last-child{margin:0;color:#778195;line-height:1.7}.circle-count{display:grid;gap:2px;padding:14px 16px;border-radius:14px;background:#d9dee5;color:#14213d;white-space:nowrap}.circle-count strong{font:500 25px 'DM Mono'}.circle-count span{font-size:11px;color:#69748a}.status,.empty{padding:28px;border:1px solid #e4dfd3;border-radius:18px;background:#fbfaf6;color:#778195;max-width:1080px;margin:0 auto}.status.error{color:#c91544}.status button{border:0;background:none;color:#c91544;font-weight:700;text-decoration:underline;cursor:pointer}.loading-state{display:grid;gap:12px}.skeleton{display:block;width:62%;height:12px;border-radius:5px;background:#ece8df;animation:skeleton 1.4s ease-in-out infinite}.family-layout{display:grid;grid-template-columns:1.3fr .7fr;gap:18px;max-width:1080px;margin:0 auto}.section-label{display:flex;justify-content:space-between;align-items:center;margin-bottom:13px;color:#8991a0;font-size:11px}.member-card{display:flex;align-items:center;gap:14px;margin-bottom:10px;padding:16px;border:1px solid #ded8ca;border-radius:15px;background:#fbfaf6}.initials{display:grid;place-items:center;width:46px;height:46px;border-radius:14px;background:#e8e4db;color:#14213d;font:600 13px 'Space Grotesk'}.member-main{min-width:0;flex:1}.member-main h2{margin:0;font:600 17px 'Space Grotesk'}.member-main p{margin:5px 0;color:#778195;font-size:12px}.member-status{color:#08765f;font-size:10px}.member-actions{display:grid;justify-items:end;gap:8px}.button{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:0;border-radius:10px;padding:13px 18px;font-size:12px;font-weight:700;cursor:pointer}.button.primary{background:#c91544;color:#fff}.button.secondary{border:1px solid #ded8ca;background:#fbfaf6;color:#14213d}.button.small{padding:9px 11px;font-size:10px}.button:disabled{opacity:.55;cursor:wait}.share-toggle,.big-toggle{display:flex;align-items:center;gap:7px;color:#69748a;font-size:10px;cursor:pointer}.share-toggle input,.big-toggle input{accent-color:#13a88a}.family-side{display:grid;gap:12px}.location-card,.alert-card{padding:21px;border-radius:17px;background:#d9ebe3;color:#075e52}.location-card h2{margin:9px 0 7px;font:600 24px 'Space Grotesk';letter-spacing:-.05em}.location-card>p:not(.eyebrow){font-size:12px;line-height:1.6;opacity:.75}.big-toggle{align-items:flex-start;margin:19px 0;padding:13px;border:1px solid #075e5240;border-radius:12px;background:#ffffff55}.big-toggle span{display:grid;gap:5px}.big-toggle b{font-size:11px;color:#075e52}.big-toggle small{font-size:10px;line-height:1.45;color:#397e71}.sos-button{border:0;border-radius:10px;padding:12px 13px;background:#8f1e39;color:#fff;font-size:11px;font-weight:700;cursor:pointer}.full{width:100%}.alert-card{background:#e8e4db;color:#14213d}.alert-card .eyebrow{color:#69748a}.alert-empty{padding-top:18px;color:#8991a0;font-size:12px}.alert-row{display:flex;gap:10px;padding:12px 0;border-top:1px solid #d8d2c8}.alert-mark{width:7px;height:7px;margin-top:5px;border-radius:50%;background:#c91544}.alert-row b,.alert-row small{display:block}.alert-row b{font-size:11px}.alert-row small{margin-top:3px;color:#8991a0;font-size:10px}.empty strong,.empty span{display:block}.invite-card{display:grid;grid-template-columns:.75fr 1.25fr;gap:20px;align-items:end;max-width:1080px;margin:40px auto 0;padding:24px;border-radius:18px;background:#e8e4db}.invite-card h2{margin:8px 0;font:600 24px 'Space Grotesk'}.invite-card p:not(.eyebrow):not(.form-message):not(.auth-hint){margin:0;color:#727b8d;font-size:12px;line-height:1.5}.auth-hint{margin:12px 0 0!important;color:#8f1e39!important;font-size:11px!important;font-weight:700}.invite-form{display:flex;align-items:flex-end;gap:9px;flex-wrap:wrap}.invite-form label{display:grid;gap:7px;flex:1;min-width:90px;color:#69748a;font-size:10px;font-weight:700}.invite-form input,.invite-form select{width:100%;padding:11px 9px;border:1px solid #ded8ca;border-radius:9px;background:#fbfaf6;color:#14213d}.form-message{grid-column:2;margin:0;color:#08765f;font-size:12px}.confirm-backdrop{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:20px;background:#14213d66}.confirm-dialog{width:min(430px,100%);padding:26px;border-radius:18px;background:#fbfaf6;box-shadow:0 24px 80px #14213d33}.confirm-dialog h2{margin:10px 0;font:600 28px 'Space Grotesk'}.confirm-dialog p:not(.eyebrow){color:#778195;font-size:13px;line-height:1.6}.dialog-actions{display:flex;justify-content:flex-end;gap:9px;margin-top:22px}.compact{padding:11px 13px}@media(max-width:800px){.page-heading{display:block}.circle-count{display:inline-grid;margin-top:18px}.family-layout{grid-template-columns:1fr}.invite-card{display:block}.invite-form{margin-top:20px}.form-message{margin-top:12px}}@media(max-width:560px){.member-card{align-items:flex-start;flex-wrap:wrap}.member-actions{width:100%;display:flex;align-items:center;justify-content:space-between;margin-left:60px}}`],
})
export class FamilyComponent {
  members: FamilyMember[] = []; alerts: Array<Record<string, string>> = []; loading = true; error = false; inviting = false; callingId = ''; sosConfirm = false; locationSharing = false; message = '';

  inviteForm = { name: '', relation: 'Parent', email: '' };

  private http = inject(HttpClient); public lang = inject(LanguageService);

  authLoaded = () => authState.loaded();

  authSignedIn = () => authState.signedIn();

  constructor() {
    effect(() => {
      if (!authState.loaded()) return;
      if (authState.signedIn()) this.load();
      else { this.loading = false; this.error = false; }
    });
  }

  private normalize(value: unknown): FamilyMember[] {
    return listFrom(value, 'members').map((item) => { const row = (item || {}) as Record<string, unknown>; return { id: text(row['id']), name: text(row['name'], this.lang.t('familyDefaultMemberName')), relation: text(row['relation'], this.lang.t('familyDefaultRelation')), phone: text(row['phone']), status: text(row['status']), alertsEnabled: row['alertsEnabled'] === undefined ? true : Boolean(row['alertsEnabled']), locationAllowed: Boolean(row['locationAllowed']) }; });
  }

  load() {
    if (!authState.signedIn()) { this.loading = false; this.error = false; return; }
    this.loading = true; this.error = false;
    this.http.get<unknown>('/api/family').subscribe({ next: value => { this.members = this.normalize(value); this.http.get<unknown>('/api/family/alerts').subscribe({ next: alerts => { this.alerts = listFrom(alerts, 'alerts') as Array<Record<string, string>>; this.loading = false; }, error: () => { this.alerts = []; this.loading = false; } }); }, error: () => { this.error = true; this.loading = false; } });
  }

  initials(name: string) { return name.split(' ').filter(Boolean).slice(0, 2).map(part => part[0]).join('').toUpperCase(); }

  invite() {
    if (!authState.signedIn()) { this.message = this.lang.t('familySignInInvite'); return; }
    if (!this.inviteForm.name.trim() || !this.inviteForm.email.trim()) return;
    this.inviting = true; this.message = '';
    this.http.post<unknown>('/api/family', { name: this.inviteForm.name.trim(), relation: this.inviteForm.relation, email: this.inviteForm.email.trim() }).subscribe({
      next: value => { const member = this.normalize([value])[0]; if (member) this.members = [...this.members, member]; this.inviteForm = { name: '', relation: 'Parent', email: '' }; this.message = this.lang.t('familyInviteSent'); this.inviting = false; },
      error: () => { this.message = this.lang.t('familyInviteError'); this.inviting = false; },
    });
  }

  setMemberSharing(member: FamilyMember, sharing: boolean) {
    if (!this.authSignedIn()) { this.message = this.lang.t('familySignInLocation'); return; }
    this.http.patch<unknown>(`/api/family/${encodeURIComponent(member.id)}`, { locationAllowed: sharing }).subscribe({
      next: value => { const updated = this.normalize([value])[0]; if (updated) Object.assign(member, updated); },
      error: () => { this.message = this.lang.t('familyLocationError'); },
    });
  }

  handoffCall(member: FamilyMember) {
    if (!authState.signedIn()) { this.message = this.lang.t('familySignInHandoff'); return; }
    this.callingId = member.id;
    this.http.post<unknown>('/api/family/call', { shareLocation: false, latitude: null, longitude: null }).subscribe({ next: () => { this.message = `${this.lang.t('familyHandoffSentPrefix')} ${member.name}.`; this.callingId = ''; }, error: () => { this.message = this.lang.t('familyHandoffError'); this.callingId = ''; } });
  }

  openSOS() { if (!authState.signedIn()) { this.message = this.lang.t('familySignInSendSos'); return; } this.sosConfirm = true; }

  sendSOS() {
    const send = (latitude: number | null = null, longitude: number | null = null) => this.http.post<unknown>('/api/family/sos', { latitude, longitude, shareLocation: latitude !== null && longitude !== null }).subscribe({ next: () => { this.sosConfirm = false; this.message = this.lang.t('familySosSent'); this.load(); }, error: () => { this.sosConfirm = false; this.message = this.lang.t('familySosError'); } });
    if (!this.locationSharing || !navigator.geolocation) { send(); return; }
    navigator.geolocation.getCurrentPosition(
      position => send(position.coords.latitude, position.coords.longitude),
      () => send()   // location denied or timed out — still send SOS without coordinates
    );
  }
}

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="offline-hero"><div><p class="eyebrow">{{ lang.t('offEyebrow') }}</p><h1>{{ lang.t('offH1') }}</h1><p>{{ lang.t('offLead') }}</p></div><div class="connection-card" [class.disconnected]="!offline.online()"><span class="connection-dot"></span><strong>{{ offline.online() ? lang.t('offOnline') : lang.t('offOffline') }}</strong><small>{{ offline.online() ? lang.t('offOnlineDesc') : lang.t('offOfflineDesc') }}</small></div></section>
    <section class="offline-grid"><article class="cache-card"><div class="cache-icon red">D</div><div><span class="eyebrow">{{ lang.t('offDonorCache') }}</span><h2>{{ offline.cachedDonors().length }} {{ offline.cachedDonors().length === 1 ? lang.t('offDonorSingular') : lang.t('offDonorPlural') }}</h2><p>{{ lang.t('offDonorCacheDesc') }}</p></div><a class="button secondary small" routerLink="/donors">{{ lang.t('offViewDonors') }}</a></article><article class="cache-card"><div class="cache-icon teal">M</div><div><span class="eyebrow">{{ lang.t('offMedicineCache') }}</span><h2>{{ offline.cachedMedicines().length }} {{ offline.cachedMedicines().length === 1 ? lang.t('offReminderSingular') : lang.t('offReminderPlural') }}</h2><p>{{ lang.t('offMedicineCacheDesc') }}</p></div><a class="button secondary small" routerLink="/elder-care">{{ lang.t('offOpenSchedule') }}</a></article></section>
    <section class="offline-plan"><div><p class="eyebrow">{{ lang.t('offBeforeTravel') }}</p><h2>{{ lang.t('offPlanH2') }}</h2></div><ol><li><span>01</span><div><b>{{ lang.t('offStep1Title') }}</b><small>{{ lang.t('offStep1Desc') }}</small></div></li><li><span>02</span><div><b>{{ lang.t('offStep2Title') }}</b><small>{{ lang.t('offStep2Desc') }}</small></div></li><li><span>03</span><div><b>{{ lang.t('offStep3Title') }}</b><small>{{ lang.t('offStep3Desc') }}</small></div></li></ol></section>
    <section class="offline-note"><div><p class="eyebrow">{{ lang.t('offPrivacyTitle') }}</p><h2>{{ lang.t('offPrivacyH2') }}</h2><p>{{ lang.t('offPrivacyDesc') }}</p></div><button type="button" class="button secondary" (click)="clearCache()">{{ lang.t('offClearCache') }}</button><p class="form-message" *ngIf="message">{{ message }}</p></section>
  `,
  styles: [`.offline-hero{display:grid;grid-template-columns:1fr 280px;gap:50px;align-items:end;max-width:1000px;margin:0 auto 40px}.offline-hero h1{margin:15px 0 12px;font:700 clamp(42px,6vw,70px)/.95 'Space Grotesk';letter-spacing:-.07em}.offline-hero p:not(.eyebrow){margin:0;max-width:650px;color:#778195;line-height:1.7}.connection-card{display:grid;grid-template-columns:auto 1fr;column-gap:9px;align-items:center;padding:20px;border-radius:17px;background:#d9ebe3;color:#075e52}.connection-card.disconnected{background:#f3ddd9;color:#8f1e39}.connection-dot{grid-row:span 2;width:11px;height:11px;border-radius:50%;background:#13a88a;box-shadow:0 0 0 7px #13a88a18}.disconnected .connection-dot{background:#c91544;box-shadow:0 0 0 7px #c9154418}.connection-card strong{font:600 16px 'Space Grotesk'}.connection-card small{font-size:11px;opacity:.72}.offline-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;max-width:1000px;margin:0 auto 18px}.cache-card{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:15px;padding:20px;border:1px solid #ded8ca;border-radius:17px;background:#fbfaf6}.cache-icon{display:grid;place-items:center;width:42px;height:42px;border-radius:13px;font:600 13px 'DM Mono'}.cache-icon.red{background:#c9154412;color:#c91544}.cache-icon.teal{background:#13a88a12;color:#08765f}.cache-card h2{margin:7px 0 4px;font:600 23px 'Space Grotesk'}.cache-card p{margin:0;color:#778195;font-size:11px;line-height:1.45}.button{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:0;border-radius:10px;padding:13px 18px;font-size:12px;font-weight:700;cursor:pointer}.button.secondary{border:1px solid #ded8ca;background:#fbfaf6;color:#14213d}.button.small{padding:9px 11px;font-size:10px}.offline-plan{max-width:1000px;margin:40px auto 18px;padding:26px;border-radius:19px;background:#14213d;color:#f7f4ec}.offline-plan h2,.offline-note h2{margin:9px 0 0;font:600 28px 'Space Grotesk';letter-spacing:-.05em}.offline-plan .eyebrow{color:#d6bd7d}.offline-plan ol{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin:28px 0 0;padding:0;list-style:none}.offline-plan li{display:flex;gap:11px;padding-top:14px;border-top:1px solid #ffffff1c}.offline-plan li>span{color:#d6bd7d;font:500 11px 'DM Mono'}.offline-plan li div{display:grid;gap:6px}.offline-plan b{font-size:12px}.offline-plan small{color:#c2c8d0;font-size:11px;line-height:1.5}.offline-note{position:relative;display:flex;align-items:end;justify-content:space-between;gap:22px;max-width:1000px;margin:0 auto;padding:24px;border-radius:18px;background:#e8e4db}.offline-note h2{color:#14213d}.offline-note p:not(.eyebrow):not(.form-message){max-width:600px;margin:8px 0 0;color:#727b8d;font-size:12px;line-height:1.6}.form-message{position:absolute;bottom:7px;right:25px;margin:0;color:#08765f;font-size:11px}@media(max-width:760px){.offline-hero{grid-template-columns:1fr;gap:20px}.offline-grid{grid-template-columns:1fr}.cache-card{grid-template-columns:auto 1fr}.cache-card .button{grid-column:2;justify-self:start}.offline-plan ol{grid-template-columns:1fr}.offline-note{display:block}.offline-note .button{margin-top:20px}.form-message{position:static;margin-top:10px}}`],
})
export class OfflineComponent {
  public offline = inject(OfflineService); public lang = inject(LanguageService); message = '';
  clearCache() {
    try { localStorage.removeItem('lifelink.cached.donors'); localStorage.removeItem('lifelink.cached.medicines'); } catch { /* Storage can be unavailable in private browsing. */ }
    this.offline.cachedDonors.set([]); this.offline.cachedMedicines.set([]); this.message = this.lang.t('offClearedMsg');
  }
}

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <ng-container *ngIf="!authLoaded()"><div class="status loading-state"><span class="skeleton"></span><span class="skeleton short"></span></div></ng-container>
    <ng-container *ngIf="authLoaded() && authSignedIn()">
      <section class="page-heading"><div><p class="eyebrow">{{ lang.t('inboxEyebrow') }}</p><h1>{{ lang.t('inboxH1') }}</h1><p>{{ lang.t('inboxLead') }}</p></div><a class="button secondary" routerLink="/match-rooms">{{ lang.t('inboxOpenChats') }}</a></section>
      <div *ngIf="error" class="status error">{{ error }}</div>
      <section class="inbox-section"><p class="eyebrow">{{ lang.t('inboxDonorAlerts') }}</p><h2>{{ lang.t('inboxRequestsMatch') }}</h2><div class="inbox-list"><article class="inbox-card" *ngFor="let alert of alerts"><div><span class="pill">{{ alert.requestCode }}</span><h3>{{ alert.title }}</h3><p>{{ alert.message }}</p><small>{{ alert.hospitalName }} · {{ alert.city }} · {{ alert.bloodGroup }} · {{ alert.units }} {{ lang.t('inboxUnitsSuffix') }}</small></div><div class="inbox-actions" *ngIf="alert.status === 'SENT' || alert.status === 'PENDING'"><button class="button primary small" (click)="respond(alert.requestId, 'ACCEPTED')">{{ lang.t('inboxAccept') }}</button><button class="button secondary small" (click)="respond(alert.requestId, 'DECLINED')">{{ lang.t('inboxDecline') }}</button></div><span *ngIf="alert.status !== 'SENT' && alert.status !== 'PENDING'" class="pill ready">{{ alert.status }}</span></article><p *ngIf="!alerts.length" class="empty-note">{{ lang.t('inboxNoAlerts') }}</p></div></section>
      <section class="inbox-section"><p class="eyebrow">{{ lang.t('inboxAppNotifs') }}</p><h2>{{ lang.t('inboxKeepClose') }}</h2><div class="inbox-list"><article class="notification-card" *ngFor="let notification of notifications" [class.unread]="!notification.read"><div><span class="eyebrow">{{ notification.type }}</span><h3>{{ notification.title }}</h3><p>{{ notification.message }}</p><small>{{ notification.createdAt | date:'medium' }}</small></div><div class="inbox-actions"><a *ngIf="notification.link" class="button secondary small" [routerLink]="notification.link">{{ lang.t('openBtn') }}</a><button *ngIf="!notification.read" class="button secondary small" (click)="markRead(notification)">{{ lang.t('inboxMarkRead') }}</button></div></article><p *ngIf="!notifications.length" class="empty-note">{{ lang.t('inboxNoNotifs') }}</p></div></section>
    </ng-container>
    <ng-container *ngIf="authLoaded() && !authSignedIn()"><section class="access-card"><p class="eyebrow">{{ lang.t('inboxEyebrow') }}</p><h1>{{ lang.t('inboxSignInH1') }}</h1><p>{{ lang.t('inboxSignInDesc') }}</p><a class="button primary" routerLink="/sign-in">{{ lang.t('inboxSignInBtn') }}</a></section></ng-container>
  `,
  styles: [`.inbox-section{max-width:1000px;margin:0 auto 30px}.inbox-section h2{margin:6px 0 14px;font:600 30px 'Space Grotesk';letter-spacing:-.05em}.inbox-list{display:grid;gap:10px}.inbox-card,.notification-card{display:flex;justify-content:space-between;align-items:center;gap:18px;padding:18px;border:1px solid #ded8ca;border-radius:16px;background:#fbfaf6}.notification-card.unread{border-left:4px solid #c91544}.inbox-card h3,.notification-card h3{margin:9px 0 5px;font:600 19px 'Space Grotesk'}.inbox-card p,.notification-card p{margin:0 0 8px;color:#778195;font-size:13px;line-height:1.5}.inbox-card small,.notification-card small{color:#8991a0;font-size:11px}.inbox-actions{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}.small{padding:10px 12px;font-size:11px}.empty-note{padding:18px;border:1px dashed #cfc8b9;border-radius:14px;color:#778195}@media(max-width:680px){.inbox-card,.notification-card{display:grid}.inbox-actions{justify-content:flex-start}}`],
})
export class NotificationsComponent implements OnInit {
  private router = inject(Router);
  private initialized = false;
  constructor() {
    effect(() => {
      if (!this.authLoaded()) return;
      if (!this.authSignedIn()) this.router.navigate(['/sign-in']);
      else if (!this.initialized) { this.initialized = true; this.load(); }
    });
  }

  private http = inject(HttpClient); public lang = inject(LanguageService);
  alerts: any[] = []; notifications: Notification[] = []; error = '';
  authLoaded() { return authState.loaded(); }
  authSignedIn() { return authState.signedIn(); }
  ngOnInit() {}
  load() {
    this.http.get<any[]>('/api/alerts').subscribe({ next: value => this.alerts = value || [], error: () => this.alerts = [] });
    this.http.get<Notification[]>('/api/notifications').subscribe({ next: value => this.notifications = value || [], error: () => this.error = this.lang.t('inboxLoadError') });
  }
  respond(requestId: string, status: string) { this.http.post(`/api/requests/${requestId}/respond`, { status }).subscribe({ next: () => this.load(), error: response => this.error = response.error?.error || this.lang.t('inboxRespondError') }); }
  markRead(notification: Notification) { this.http.patch(`/api/notifications/${notification.id}/read`, {}).subscribe({ next: () => notification.read = true }); }
}
@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <ng-container *ngIf="!authLoaded()"><div class="status loading-state"><span class="skeleton"></span><span class="skeleton short"></span></div></ng-container>
    <ng-container *ngIf="authLoaded() && authSignedIn()"><section class="page-heading"><div><p class="eyebrow">{{ lang.t('roomsEyebrow') }}</p><h1>{{ lang.t('roomsH1') }}</h1><p>{{ lang.t('roomsLead') }}</p></div><a class="back-alerts-btn" routerLink="/notifications"><span aria-hidden="true">←</span> {{ lang.t('roomsBackAlerts') }}</a></section><section class="room-list"><article class="room-card" *ngFor="let room of rooms"><div class="room-avatar">{{ room.bloodGroup }}</div><div><p class="eyebrow">{{ room.requestCode }}</p><h2>{{ room.counterpart?.name || lang.t('roomsPrivateMatch') }}</h2><p>{{ room.hospitalName }} · {{ room.city }} · {{ room.status }}</p></div><a class="button primary small" [routerLink]="['/match-rooms', room.id]">{{ lang.t('roomsOpenChat') }}</a></article><p *ngIf="!rooms.length" class="empty-note">{{ lang.t('roomsEmpty') }}</p></section></ng-container>
    <ng-container *ngIf="authLoaded() && !authSignedIn()"><section class="access-card"><p class="eyebrow">{{ lang.t('roomsAccessEyebrow') }}</p><h1>{{ lang.t('roomsSignInH1') }}</h1><a class="button primary" routerLink="/sign-in">{{ lang.t('inboxSignInBtn') }}</a></section></ng-container>
  `,
   styles: [`.back-alerts-btn{display:inline-flex;align-items:center;gap:9px;align-self:flex-end;margin-bottom:6px;padding:11px 15px;border:1px solid #d8d2c8;border-radius:11px;background:#fbfaf6;color:#14213d;font:700 12px 'DM Sans';text-decoration:none;white-space:nowrap;box-shadow:0 3px 10px rgba(20,33,61,.05);transition:background .18s ease,border-color .18s ease,color .18s ease,transform .18s ease,box-shadow .18s ease}.back-alerts-btn span{display:grid;place-items:center;width:18px;height:18px;border-radius:50%;background:#f3ddd9;color:#8f1e39;font-size:15px;line-height:1;transition:transform .18s ease}.back-alerts-btn:hover{border-color:#c91544;background:#fff;color:#c91544;transform:translateY(-2px);box-shadow:0 8px 20px rgba(20,33,61,.09)}.back-alerts-btn:hover span{transform:translateX(-2px)}.room-list{display:grid;gap:12px;max-width:1000px;margin:0 auto}.room-card{display:flex;align-items:center;gap:16px;padding:20px;border:1px solid #ded8ca;border-radius:17px;background:#fbfaf6}.room-card>div:nth-child(2){flex:1}.room-avatar{display:grid;place-items:center;width:52px;height:52px;border-radius:14px;background:#f3ddd9;color:#8f1e39;font:700 13px 'DM Mono'}.room-card h2{margin:5px 0;font:600 23px 'Space Grotesk'}.room-card p:not(.eyebrow){margin:0;color:#778195;font-size:12px}.empty-note{padding:18px;border:1px dashed #cfc8b9;border-radius:14px;color:#778195}@media(max-width:800px){.back-alerts-btn{align-self:flex-start;margin-top:20px;margin-bottom:0}}@media(max-width:600px){.room-card{align-items:flex-start;flex-wrap:wrap}.room-card .button{margin-left:68px}}`],
})
export class MatchRoomsComponent implements OnInit {
  private router = inject(Router);
  private initialized = false;
  constructor() {
    effect(() => {
      if (!this.authLoaded()) return;
      if (!this.authSignedIn()) this.router.navigate(['/sign-in']);
      else if (!this.initialized) { this.initialized = true; this.load(); }
    });
  }

  private http = inject(HttpClient); public lang = inject(LanguageService); rooms: any[] = [];
  authLoaded() { return authState.loaded(); }
  authSignedIn() { return authState.signedIn(); }
  ngOnInit() {}
  private load() { this.http.get<any[]>('/api/match-rooms').subscribe({ next: value => this.rooms = value || [] }); }
}

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <ng-container *ngIf="!authLoaded()"><div class="status loading-state"><span class="skeleton"></span><span class="skeleton short"></span></div></ng-container>
    <ng-container *ngIf="authLoaded() && authSignedIn()"><section class="page-heading"><div><a routerLink="/match-rooms" class="eyebrow">← {{ lang.t('roomChatBackLink') }}</a><h1>{{ room?.counterpart?.name || lang.t('roomChatDefaultTitle') }}</h1><p *ngIf="room">{{ room.requestCode }} · {{ room.hospitalName }} · {{ room.bloodGroup }} · {{ room.units }} {{ lang.t('inboxUnitsSuffix') }}</p></div><a class="button secondary" routerLink="/notifications">{{ lang.t('roomChatAlertsBtn') }}</a></section><section class="chat-shell"><div class="chat-messages"><div *ngFor="let item of messages" class="chat-bubble" [class.mine]="item.senderRole === room?.role"><span>{{ item.senderRole === room?.role ? lang.t('roomChatYou') : room?.counterpart?.name }}</span><p>{{ item.body }}</p><small>{{ item.createdAt | date:'short' }}</small></div><p *ngIf="!messages.length" class="empty-note">{{ lang.t('roomChatEmpty') }}</p></div><form class="chat-form" (ngSubmit)="send()"><input [(ngModel)]="draft" name="draft" [placeholder]="lang.t('roomChatPlaceholder')" maxlength="1000" required><button class="button primary" type="submit" [disabled]="sending">{{ lang.t('roomChatSend') }}</button></form></section></ng-container>
    <ng-container *ngIf="authLoaded() && !authSignedIn()"><section class="access-card"><p class="eyebrow">{{ lang.t('roomsAccessEyebrow') }}</p><h1>{{ lang.t('roomChatSignInH1') }}</h1><a class="button primary" routerLink="/sign-in">{{ lang.t('inboxSignInBtn') }}</a></section></ng-container>
  `,
  styles: [`.chat-shell{max-width:820px;margin:0 auto;border:1px solid #ded8ca;border-radius:19px;background:#fbfaf6;overflow:hidden}.chat-messages{display:grid;gap:10px;min-height:390px;max-height:540px;overflow:auto;padding:20px;background:#f4f1e9}.chat-bubble{max-width:75%;padding:12px 14px;border-radius:14px 14px 14px 3px;background:#fff;color:#14213d}.chat-bubble.mine{margin-left:auto;border-radius:14px 14px 3px 14px;background:#14213d;color:#fff}.chat-bubble span,.chat-bubble small{display:block;font-size:10px;opacity:.62}.chat-bubble p{margin:6px 0;line-height:1.45;font-size:13px}.chat-form{display:flex;gap:10px;padding:16px}.chat-form input{flex:1;min-width:0;border:1px solid #ded8ca;border-radius:10px;padding:12px;background:#fbfaf6}.empty-note{padding:18px;border:1px dashed #cfc8b9;border-radius:14px;color:#778195}@media(max-width:600px){.chat-bubble{max-width:90%}.chat-form{padding:11px}}`],
})
export class MatchRoomComponent implements OnInit, OnDestroy {
  private router = inject(Router);
  private initialized = false;
  constructor() {
    effect(() => {
      if (!this.authLoaded()) return;
      if (!this.authSignedIn()) this.router.navigate(['/sign-in']);
      else if (!this.initialized) {
        this.initialized = true;
        this.load();
        this.timer = window.setInterval(() => this.loadMessages(), 6000);
      }
    });
  }

  private http = inject(HttpClient); private route = inject(ActivatedRoute); private timer?: number; public lang = inject(LanguageService);
  room: any = null; messages: any[] = []; draft = ''; sending = false; error = '';
  authLoaded() { return authState.loaded(); }
  authSignedIn() { return authState.signedIn(); }
  ngOnInit() {}
  load() {
    const id = this.route.snapshot.paramMap.get('roomId'); if (!id) return;
    this.http.get<any>(`/api/match-rooms/${id}`).subscribe({ next: result => { this.room = result; this.messages = result.messages || []; } });
  }
  loadMessages() {
    const id = this.route.snapshot.paramMap.get('roomId'); if (!id) return;
    this.http.get<any[]>(`/api/match-rooms/${id}/messages`).subscribe({ next: result => this.messages = result || [] });
  }
  send() {
    const id = this.route.snapshot.paramMap.get('roomId'); if (!id || !this.draft.trim()) return;
    const body = this.draft.trim(); this.draft = '';
    this.sending = true; this.http.post<any>(`/api/match-rooms/${id}/messages`, { body }).subscribe({ next: () => { this.sending = false; this.loadMessages(); }, error: () => { this.draft = body; this.error = this.lang.t('roomChatSendError'); this.sending = false; } });
  }
  ngOnDestroy() { if (this.timer) window.clearInterval(this.timer); }
}

// ══════════════════════════════════════════════════════════════════════════════
// ADMIN PANEL
// ══════════════════════════════════════════════════════════════════════════════
interface AdminOverview {
  totalDonors: number; verifiedDonors: number; activeRequests: number;
  criticalRequests: number; successfulMatches: number; pendingRequests: number;
  donationsCompleted: number;
  donorsByCity: { city: string; count: number }[];
  bloodGroupAvailability: { bloodGroup: string; count: number }[];
}
interface AdminUser {
  clerkUserId: string; email?: string; name?: string; bloodGroup?: string;
  city?: string; availableForEmergency?: boolean; verified?: boolean; createdAt: string;
  hasDonorProfile?: boolean;
}
interface AdminHospital {
  id: string; name: string; kind: string; city: string; area: string;
  address: string; phone: string; emergencyPhone?: string; mapsQuery?: string;
  services: string; bedsAvailable?: number; oxygenAvailable?: boolean;
  availabilityUpdatedAt?: string; verified: boolean;
}
interface HospitalForm {
  name: string; kind: string; city: string; area: string; address: string;
  phone: string; emergencyPhone: string; mapsQuery: string; services: string;
  bedsAvailable: number | null; oxygenAvailable: boolean; verified: boolean;
}

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
  <div class="adm-root">
    <!-- Sidebar -->
    <aside class="adm-sidebar">
      <div class="adm-logo">
        <svg viewBox="0 0 36 44" width="20" height="24" fill="none"><path d="M18 1C18 1 3 17 3 27C3 35.28 9.72 42 18 42C26.28 42 33 35.28 33 27C33 17 18 1 18 1Z" fill="#c91544"/><path d="M11 22C10 18 13 13 16 11" stroke="white" stroke-width="2.2" stroke-linecap="round" opacity="0.45"/></svg>
        <div><strong>LifeLink</strong><small>Admin Panel</small></div>
      </div>
      <nav class="adm-nav">
        <button [class.active]="tab==='overview'" (click)="tab='overview'">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="7" height="7" rx="1" stroke="currentColor" stroke-width="2"/><rect x="14" y="3" width="7" height="7" rx="1" stroke="currentColor" stroke-width="2"/><rect x="3" y="14" width="7" height="7" rx="1" stroke="currentColor" stroke-width="2"/><rect x="14" y="14" width="7" height="7" rx="1" stroke="currentColor" stroke-width="2"/></svg>
          Overview
        </button>
        <button [class.active]="tab==='users'" (click)="tab='users'; loadUsers()">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="9" cy="7" r="4" stroke="currentColor" stroke-width="2"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
          Users
          <span class="adm-badge" *ngIf="overview || users.length">{{ users.length || overview.totalDonors }}</span>
        </button>
        <button [class.active]="tab==='hospitals'" (click)="tab='hospitals'; loadHospitals()">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><polyline points="9 22 9 12 15 12 15 22" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
          Hospitals
          <span class="adm-badge" *ngIf="hospitals.length">{{ hospitals.length }}</span>
        </button>
        <button [class.active]="tab==='settings'" (click)="tab='settings'; loadSettings()">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" stroke="currentColor" stroke-width="2"/></svg>
          Settings
          <span class="adm-badge adm-badge-green" *ngIf="groqKeySet">ON</span>
        </button>
      </nav>
      <a class="adm-back" routerLink="/dashboard">← Back to app</a>
    </aside>

    <!-- Main content -->
    <main class="adm-main">

      <!-- ── OVERVIEW ─────────────────────────────────────────────────── -->
      <div *ngIf="tab==='overview'">
        <div class="adm-page-head"><h1>Overview</h1><p>Platform-wide statistics at a glance.</p></div>
        <div *ngIf="loadingOverview" class="adm-loading">Loading…</div>
        <div *ngIf="overview" class="adm-content">
          <!-- Stats grid -->
          <div class="ov-stat-grid">
            <div class="ov-stat ov-red">
              <span class="ov-val">{{ overview.totalDonors }}</span>
              <span class="ov-lbl">Total Donors</span>
            </div>
            <div class="ov-stat ov-teal">
              <span class="ov-val">{{ overview.verifiedDonors }}</span>
              <span class="ov-lbl">Verified Donors</span>
            </div>
            <div class="ov-stat ov-gold">
              <span class="ov-val">{{ overview.activeRequests }}</span>
              <span class="ov-lbl">Active Requests</span>
            </div>
            <div class="ov-stat ov-crit">
              <span class="ov-val">{{ overview.criticalRequests }}</span>
              <span class="ov-lbl">Critical Requests</span>
            </div>
            <div class="ov-stat ov-ink">
              <span class="ov-val">{{ overview.donationsCompleted }}</span>
              <span class="ov-lbl">Donations Completed</span>
            </div>
            <div class="ov-stat ov-green">
              <span class="ov-val">{{ overview.successfulMatches }}</span>
              <span class="ov-lbl">Successful Matches</span>
            </div>
          </div>

          <!-- Two column detail -->
          <div class="ov-detail-row">
            <div class="adm-card">
              <h3>Donors by City</h3>
              <div class="ov-bar-list">
                <div class="ov-bar-row" *ngFor="let c of overview.donorsByCity.slice(0,8)">
                  <span class="ov-bar-city">{{ c.city }}</span>
                  <div class="ov-bar-track"><div class="ov-bar-fill" [style.width.%]="barPct(c.count, overview.donorsByCity)"></div></div>
                  <span class="ov-bar-count">{{ c.count }}</span>
                </div>
                <div *ngIf="!overview.donorsByCity.length" class="ov-empty">No data yet</div>
              </div>
            </div>
            <div class="adm-card">
              <h3>Blood Group Availability</h3>
              <div class="ov-bg-grid">
                <div class="ov-bg-cell" *ngFor="let g of overview.bloodGroupAvailability">
                  <span class="ov-bg-badge">{{ g.bloodGroup }}</span>
                  <span class="ov-bg-count">{{ g.count }}</span>
                  <span class="ov-bg-lbl">donors</span>
                </div>
                <div *ngIf="!overview.bloodGroupAvailability.length" class="ov-empty">No data yet</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ── USERS ────────────────────────────────────────────────────── -->
      <div *ngIf="tab==='users'">
        <div class="adm-page-head">
          <div><h1>Users</h1><p>All accounts that have signed in — {{ users.length }} total, {{ donorCount() }} with donor profiles.</p></div>
          <input class="adm-search" [(ngModel)]="userSearch" placeholder="Search by name, email, city…">
        </div>
        <div *ngIf="loadingUsers" class="adm-loading">Loading…</div>
        <div *ngIf="!loadingUsers" class="adm-card adm-table-wrap">
          <table class="adm-table">
            <thead><tr>
              <th>Name</th><th>Email</th><th>Profile</th><th>Blood Group</th><th>City</th>
              <th>Available</th><th>Verified</th><th>Joined</th>
            </tr></thead>
            <tbody>
              <tr *ngFor="let u of filteredUsers" class="adm-row">
                <td><strong>{{ u.name || '—' }}</strong></td>
                <td class="adm-muted">{{ u.email || '—' }}</td>
                <td>
                  <span class="adm-status-chip" [class.chip-yes]="u.hasDonorProfile" [class.chip-no]="!u.hasDonorProfile">
                    {{ u.hasDonorProfile ? 'Donor' : 'No profile' }}
                  </span>
                </td>
                <td><span class="adm-bg-pill" *ngIf="u.bloodGroup">{{ u.bloodGroup }}</span><span *ngIf="!u.bloodGroup" class="adm-muted">—</span></td>
                <td>{{ u.city || '—' }}</td>
                <td>
                  <span *ngIf="u.hasDonorProfile" class="adm-status-chip" [class.chip-yes]="u.availableForEmergency" [class.chip-no]="!u.availableForEmergency">
                    {{ u.availableForEmergency ? 'Yes' : 'No' }}
                  </span>
                  <span *ngIf="!u.hasDonorProfile" class="adm-muted">—</span>
                </td>
                <td>
                  <span *ngIf="u.hasDonorProfile" class="adm-status-chip" [class.chip-yes]="u.verified" [class.chip-no]="!u.verified">
                    {{ u.verified ? 'Verified' : 'Unverified' }}
                  </span>
                  <span *ngIf="!u.hasDonorProfile" class="adm-muted">—</span>
                </td>
                <td class="adm-muted">{{ u.createdAt | date:'d MMM y' }}</td>
              </tr>
              <tr *ngIf="!filteredUsers.length"><td colspan="8" class="ov-empty">No users found</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- ── HOSPITALS ────────────────────────────────────────────────── -->
      <div *ngIf="tab==='hospitals'">
        <div class="adm-page-head">
          <div><h1>Hospitals</h1><p>Add, edit, or remove hospital entries.</p></div>
          <button class="adm-btn adm-btn-red" (click)="openModal()">+ Add Hospital</button>
        </div>
        <div *ngIf="loadingHospitals" class="adm-loading">Loading…</div>
        <div *ngIf="hospitalError" class="adm-error">{{ hospitalError }}</div>
        <div *ngIf="!loadingHospitals" class="adm-card adm-table-wrap">
          <table class="adm-table">
            <thead><tr>
              <th>Name</th><th>Type</th><th>City</th><th>Area</th>
              <th>Phone</th><th>Beds</th><th>O₂</th><th>Verified</th><th>Actions</th>
            </tr></thead>
            <tbody>
              <tr *ngFor="let h of hospitals" class="adm-row">
                <td><strong>{{ h.name }}</strong></td>
                <td><span class="adm-kind-pill">{{ h.kind }}</span></td>
                <td>{{ h.city }}</td>
                <td class="adm-muted">{{ h.area }}</td>
                <td class="adm-muted">{{ h.phone }}</td>
                <td>{{ h.bedsAvailable ?? '—' }}</td>
                <td>
                  <span class="adm-status-chip" [class.chip-yes]="h.oxygenAvailable" [class.chip-no]="h.oxygenAvailable===false">
                    {{ h.oxygenAvailable === true ? 'Yes' : h.oxygenAvailable === false ? 'No' : '—' }}
                  </span>
                </td>
                <td>
                  <span class="adm-status-chip" [class.chip-yes]="h.verified" [class.chip-no]="!h.verified">
                    {{ h.verified ? 'Yes' : 'No' }}
                  </span>
                </td>
                <td class="adm-actions">
                  <button class="adm-icon-btn adm-edit" (click)="editHospital(h)" title="Edit">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4z"/></svg>
                  </button>
                  <button class="adm-icon-btn adm-delete" (click)="confirmDelete(h)" title="Delete">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
                  </button>
                </td>
              </tr>
              <tr *ngIf="!hospitals.length"><td colspan="9" class="ov-empty">No hospitals yet. Click "+ Add Hospital" to add one.</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- ── SETTINGS ────────────────────────────────────────────────── -->
      <div *ngIf="tab==='settings'">
        <div class="adm-page-head">
          <div><h1>Settings</h1><p>Configure AI providers and platform options.</p></div>
        </div>

        <!-- Groq API card -->
        <div class="adm-card st-card">
          <div class="st-card-head">
            <div class="st-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="#c91544" stroke-width="2"/><path d="M12 8v4l3 3" stroke="#c91544" stroke-width="2" stroke-linecap="round"/></svg>
            </div>
            <div>
              <h3>Health AI — Groq API</h3>
              <p>Health AI will use Groq's <strong>llama-3.3-70b-versatile</strong> — Groq's recommended production model. Very fast, very cheap on Groq's free tier.</p>
            </div>
            <span class="st-status-pill" [class.pill-on]="groqKeySet" [class.pill-off]="!groqKeySet">
              {{ groqKeySet ? '● Active' : '○ Not set' }}
            </span>
          </div>

          <!-- Current key display -->
          <div *ngIf="groqKeySet" class="st-current-key">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><rect x="3" y="11" width="18" height="11" rx="2" stroke="#07836b" stroke-width="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4" stroke="#07836b" stroke-width="2" stroke-linecap="round"/></svg>
            <span>Saved key: <code>{{ maskedKey }}</code></span>
            <button class="adm-icon-btn adm-delete" (click)="clearGroqKey()" [disabled]="settingSaving" title="Remove key">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>

          <!-- Input form -->
          <div class="st-form">
            <div class="st-form-row">
              <div class="st-input-wrap">
                <svg class="st-key-icon" width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
                <input
                  [type]="showGroqKey ? 'text' : 'password'"
                  [(ngModel)]="newGroqKey"
                  name="groqKey"
                  placeholder="gsk_••••••••••••••••••••••••••••••••••••"
                  class="st-input"
                  autocomplete="off"
                  spellcheck="false"
                >
                <button class="st-eye-btn" type="button" (click)="showGroqKey=!showGroqKey" [title]="showGroqKey ? 'Hide' : 'Show'">
                  <svg *ngIf="!showGroqKey" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  <svg *ngIf="showGroqKey" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                </button>
              </div>
              <button class="adm-btn adm-btn-red" (click)="saveGroqKey()" [disabled]="settingSaving || !newGroqKey.trim()">
                {{ settingSaving ? 'Saving…' : (groqKeySet ? 'Update Key' : 'Save Key') }}
              </button>
            </div>
            <div *ngIf="settingError" class="adm-error" style="margin-top:8px">{{ settingError }}</div>
            <div *ngIf="settingSuccess" class="st-success">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>
              {{ settingSuccess }}
            </div>
          </div>

          <!-- Model picker (only shown once a key is saved) -->
          <div class="st-model-section" *ngIf="groqKeySet">
            <div class="st-model-head">
              <div>
                <strong>Active model</strong>
                <span class="st-model-current" *ngIf="activeModel">{{ activeModel }}</span>
                <span class="st-model-current st-model-auto" *ngIf="!activeModel">Auto-detect on first use</span>
              </div>
              <button class="adm-btn adm-btn-ghost" (click)="loadGroqModels()" [disabled]="loadingModels">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
                {{ loadingModels ? 'Loading…' : 'Load available models' }}
              </button>
            </div>
            <div *ngIf="modelsError" class="adm-error" style="margin-top:8px">{{ modelsError }}</div>
            <div class="st-model-list" *ngIf="availableModels.length">
              <p class="st-model-hint">Pick the model your API key has access to:</p>
              <div class="st-model-grid">
                <button
                  *ngFor="let m of availableModels"
                  class="st-model-chip"
                  [class.st-model-chip-active]="m === activeModel"
                  (click)="selectModel(m)"
                  [disabled]="savingModel">
                  {{ m }}
                  <span *ngIf="m === activeModel" class="st-chip-tick">✓</span>
                </button>
              </div>
            </div>
          </div>

          <div class="st-help">
            <strong>How to get a Groq API key:</strong>
            <ol>
              <li>Go to <a href="https://console.groq.com/keys" target="_blank" rel="noopener">console.groq.com/keys</a></li>
              <li>Sign up or log in (free)</li>
              <li>Click <em>"Create API Key"</em> → copy the key starting with <code>gsk_</code></li>
              <li>Paste it above and click <strong>Save Key</strong></li>
              <li>Then click <strong>"Load available models"</strong> and pick one</li>
            </ol>
            <p class="st-note">The key is stored securely in the database and never exposed to frontend users.</p>
          </div>
        </div>

        <!-- Status indicator -->
        <div class="adm-card st-status-card" *ngIf="settingsLoaded">
          <h3>Current AI Provider</h3>
          <div class="st-provider-row">
            <div class="st-provider" [class.active]="groqKeySet">
              <div class="st-prov-icon st-groq">G</div>
              <div>
                <strong>Groq</strong>
                <span>llama-3.3-70b-versatile · Free tier</span>
              </div>
              <span class="st-status-pill pill-on" *ngIf="groqKeySet">● In use</span>
            </div>
            <div class="st-provider" [class.active]="!groqKeySet">
              <div class="st-prov-icon st-openai">AI</div>
              <div>
                <strong>Replit OpenAI Proxy</strong>
                <span>gpt-5.6-terra · Managed</span>
              </div>
              <span class="st-status-pill pill-on" *ngIf="!groqKeySet">● In use</span>
              <span class="st-status-pill pill-off" *ngIf="groqKeySet">Fallback</span>
            </div>
          </div>
        </div>
      </div>

    </main>
  </div>

  <!-- ── Hospital Modal ─────────────────────────────────────────────── -->
  <div class="adm-overlay" *ngIf="showModal" (click)="closeModal()">
    <div class="adm-modal" (click)="$event.stopPropagation()">
      <div class="adm-modal-head">
        <h2>{{ editingId ? 'Edit Hospital' : 'Add Hospital' }}</h2>
        <button class="adm-modal-close" (click)="closeModal()">×</button>
      </div>
      <form class="adm-form" (ngSubmit)="saveHospital()">
        <div class="adm-form-2col">
          <label>Hospital Name *<input [(ngModel)]="form.name" name="name" required placeholder="e.g. Shifa International Hospital"></label>
          <label>Type *
            <select [(ngModel)]="form.kind" name="kind">
              <option value="HOSPITAL">Hospital</option>
              <option value="BLOOD_BANK">Blood Bank</option>
              <option value="CLINIC">Clinic</option>
              <option value="EMERGENCY">Emergency Centre</option>
            </select>
          </label>
        </div>
        <div class="adm-form-2col">
          <label>City *<input [(ngModel)]="form.city" name="city" required placeholder="e.g. Lahore"></label>
          <label>Area *<input [(ngModel)]="form.area" name="area" required placeholder="e.g. Gulberg III"></label>
        </div>
        <label>Address *<input [(ngModel)]="form.address" name="address" required placeholder="Full street address"></label>
        <div class="adm-form-2col">
          <label>Phone *<input [(ngModel)]="form.phone" name="phone" required placeholder="+92 42 xxx xxxx"></label>
          <label>Emergency Phone<input [(ngModel)]="form.emergencyPhone" name="emergencyPhone" placeholder="+92 42 xxx xxxx"></label>
        </div>
        <label>Services<input [(ngModel)]="form.services" name="services" placeholder="e.g. Emergency, Blood bank, ICU, Oxygen"></label>
        <div class="adm-form-2col">
          <label>Beds Available<input type="number" [(ngModel)]="form.bedsAvailable" name="bedsAvailable" min="0" placeholder="0"></label>
          <label>Maps Query<input [(ngModel)]="form.mapsQuery" name="mapsQuery" placeholder="Hospital name + city for Google Maps"></label>
        </div>
        <div class="adm-form-checks">
          <label class="adm-check"><input type="checkbox" [(ngModel)]="form.oxygenAvailable" name="oxygenAvailable"> Oxygen Available</label>
          <label class="adm-check"><input type="checkbox" [(ngModel)]="form.verified" name="verified"> Mark as Verified</label>
        </div>
        <div *ngIf="saveError" class="adm-error">{{ saveError }}</div>
        <div class="adm-modal-foot">
          <button type="button" class="adm-btn adm-btn-ghost" (click)="closeModal()">Cancel</button>
          <button type="submit" class="adm-btn adm-btn-red" [disabled]="saving">
            {{ saving ? 'Saving…' : (editingId ? 'Save Changes' : 'Add Hospital') }}
          </button>
        </div>
      </form>
    </div>
  </div>

  <!-- ── Delete confirm ────────────────────────────────────────────── -->
  <div class="adm-overlay" *ngIf="deleteTarget" (click)="deleteTarget=null">
    <div class="adm-confirm" (click)="$event.stopPropagation()">
      <h3>Delete hospital?</h3>
      <p><strong>{{ deleteTarget?.name }}</strong> will be permanently removed from the directory.</p>
      <div class="adm-modal-foot">
        <button class="adm-btn adm-btn-ghost" (click)="deleteTarget=null">Cancel</button>
        <button class="adm-btn adm-btn-danger" (click)="doDelete()" [disabled]="saving">
          {{ saving ? 'Deleting…' : 'Yes, delete' }}
        </button>
      </div>
    </div>
  </div>
  `,
  styles: [`
    :host { display: block; }

    /* ── Layout — break out of main's padding ───────────────────────── */
    .adm-root {
      display: grid;
      grid-template-columns: 230px 1fr;
      min-height: calc(100vh - 100px);
      background: #f5f3ef;
      /* bleed out of main's padding */
      margin: calc(-1 * clamp(38px,6vw,84px)) calc(-1 * clamp(18px,4vw,42px));
    }

    /* Sidebar */
    .adm-sidebar {
      background: #14213d;
      display: flex; flex-direction: column;
      padding: 24px 0;
      position: sticky; top: 0; height: 100vh;
      overflow-y: auto;
    }
    .adm-logo {
      display: flex; align-items: center; gap: 10px;
      padding: 0 20px 24px;
      border-bottom: 1px solid rgba(255,255,255,.08);
      margin-bottom: 16px;
    }
    .adm-logo strong { display: block; color: #f7f4ec; font: 700 15px 'Space Grotesk'; }
    .adm-logo small  { display: block; color: #c91544; font: 500 10px 'DM Mono'; letter-spacing: .06em; text-transform: uppercase; }

    .adm-nav { display: flex; flex-direction: column; gap: 3px; padding: 0 12px; flex: 1; }
    .adm-nav button {
      display: flex; align-items: center; gap: 10px;
      padding: 11px 14px; border-radius: 10px; border: none;
      background: none; color: #8ba0bb; font: 600 13px 'DM Sans';
      cursor: pointer; text-align: left; width: 100%;
      transition: background .15s, color .15s;
    }
    .adm-nav button:hover { background: rgba(255,255,255,.06); color: #d6dce8; }
    .adm-nav button.active { background: rgba(201,21,68,.2); color: #f7f4ec; }
    .adm-nav button.active svg { color: #c91544; }
    .adm-badge {
      margin-left: auto; background: rgba(201,21,68,.25); color: #e87f97;
      font: 600 10px 'DM Mono'; padding: 2px 7px; border-radius: 99px;
    }

    .adm-back {
      margin: 16px 12px 0;
      display: block; padding: 10px 14px; border-radius: 10px;
      color: #5a6d84; font: 500 12px 'DM Mono'; text-decoration: none;
      transition: color .15s;
    }
    .adm-back:hover { color: #d6dce8; }

    /* Main */
    .adm-main {
      padding: clamp(24px,3vw,40px);
      overflow-y: auto;
      max-height: 100vh;
    }

    /* ── Page head ───────────────────────────────────────────────────── */
    .adm-page-head {
      display: flex; align-items: flex-start; justify-content: space-between;
      flex-wrap: wrap; gap: 12px; margin-bottom: 24px;
    }
    .adm-page-head h1 { margin: 0 0 4px; font: 700 26px 'Space Grotesk'; color: #14213d; letter-spacing: -.04em; }
    .adm-page-head p  { margin: 0; color: #8991a0; font-size: 13px; }
    .adm-search {
      border: 1px solid #ddd8ce; border-radius: 10px; background: #fff;
      padding: 9px 14px; font-size: 13px; color: #14213d; width: 260px;
      outline: none; transition: border-color .15s;
    }
    .adm-search:focus { border-color: #c91544; }

    /* ── Cards & loading ─────────────────────────────────────────────── */
    .adm-card { background: #fff; border: 1px solid #ede9e0; border-radius: 18px; padding: 22px; box-shadow: 0 2px 12px rgba(20,33,61,.05); margin-bottom: 20px; }
    .adm-card h3 { margin: 0 0 16px; font: 700 15px 'Space Grotesk'; color: #14213d; }
    .adm-loading { color: #8991a0; font-size: 13px; padding: 24px 0; }
    .adm-error { color: #c91544; background: #c9154410; border: 1px solid #c9154430; border-radius: 10px; padding: 10px 14px; font-size: 13px; margin-bottom: 14px; }
    .adm-content { }
    .ov-empty { padding: 16px; color: #9ca3af; font-size: 13px; text-align: center; }

    /* ── Overview stats ──────────────────────────────────────────────── */
    .ov-stat-grid {
      display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin-bottom: 20px;
    }
    .ov-stat {
      padding: 20px 22px; border-radius: 16px; display: flex; flex-direction: column; gap: 5px;
    }
    .ov-val { font: 700 32px 'DM Mono'; letter-spacing: -.05em; }
    .ov-lbl { font: 500 11px 'DM Mono'; letter-spacing: .05em; text-transform: uppercase; opacity: .75; }
    .ov-red   { background: #c9154412; color: #8f1e39; }
    .ov-teal  { background: #13a88a12; color: #065a4a; }
    .ov-gold  { background: #d6bd7d22; color: #7a5a00; }
    .ov-crit  { background: #ff6b3514; color: #8b3600; }
    .ov-ink   { background: #14213d0e; color: #14213d; }
    .ov-green { background: #13a88a18; color: #065a4a; }

    /* Overview detail */
    .ov-detail-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .ov-bar-list { display: flex; flex-direction: column; gap: 10px; }
    .ov-bar-row { display: flex; align-items: center; gap: 10px; }
    .ov-bar-city { font: 600 12px 'DM Sans'; color: #14213d; min-width: 80px; }
    .ov-bar-track { flex: 1; height: 6px; background: #f0ebe2; border-radius: 99px; overflow: hidden; }
    .ov-bar-fill { height: 100%; background: #c91544; border-radius: 99px; transition: width .4s ease; min-width: 4px; }
    .ov-bar-count { font: 600 12px 'DM Mono'; color: #8991a0; min-width: 28px; text-align: right; }
    .ov-bg-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 10px; }
    .ov-bg-cell { display: flex; flex-direction: column; align-items: center; gap: 3px; padding: 12px 8px; background: #faf8f5; border: 1px solid #ede9e0; border-radius: 12px; }
    .ov-bg-badge { font: 800 16px 'DM Mono'; color: #c91544; letter-spacing: -.02em; }
    .ov-bg-count { font: 700 20px 'Space Grotesk'; color: #14213d; }
    .ov-bg-lbl { font-size: 10px; color: #9ca3af; }

    /* ── Table ───────────────────────────────────────────────────────── */
    .adm-table-wrap { padding: 0; overflow-x: auto; }
    .adm-table { width: 100%; border-collapse: collapse; font-size: 13px; }
    .adm-table th {
      padding: 12px 16px; background: #faf8f5; border-bottom: 1px solid #ede9e0;
      text-align: left; font: 700 11px 'DM Mono'; color: #8991a0; letter-spacing: .06em; text-transform: uppercase;
      white-space: nowrap;
    }
    .adm-table td { padding: 13px 16px; border-bottom: 1px solid #f5f0e8; vertical-align: middle; }
    .adm-row:last-child td { border-bottom: none; }
    .adm-row:hover td { background: #fdfbf8; }
    .adm-muted { color: #8991a0; }

    .adm-bg-pill {
      display: inline-block; padding: 3px 10px; border-radius: 99px;
      background: #c91544; color: #fff; font: 700 11px 'DM Mono';
    }
    .adm-kind-pill {
      display: inline-block; padding: 3px 9px; border-radius: 99px;
      background: #14213d12; color: #14213d; font: 600 10px 'DM Mono'; letter-spacing: .04em;
    }
    .adm-status-chip {
      display: inline-flex; align-items: center; gap: 5px;
      padding: 3px 9px; border-radius: 99px; font: 600 11px 'DM Mono';
    }
    .chip-yes { background: #13a88a12; color: #07836b; border: 1px solid #13a88a30; }
    .chip-no  { background: #f0eee9; color: #9ca3af; border: 1px solid #e4dfd3; }

    /* Actions */
    .adm-actions { display: flex; gap: 6px; }
    .adm-icon-btn {
      display: grid; place-items: center; width: 30px; height: 30px; border-radius: 8px;
      border: 1px solid #ede9e0; background: #faf8f5; cursor: pointer;
      transition: background .15s, border-color .15s, color .15s;
    }
    .adm-edit { color: #5a6d84; }
    .adm-edit:hover { background: #ddeef7; border-color: #b0cfe0; color: #1a5e80; }
    .adm-delete { color: #9ca3af; }
    .adm-delete:hover { background: #fde8ec; border-color: #f0b0bc; color: #c91544; }

    /* ── Buttons ─────────────────────────────────────────────────────── */
    .adm-btn {
      display: inline-flex; align-items: center; gap: 7px;
      padding: 10px 18px; border-radius: 11px; border: none;
      font: 700 13px 'DM Sans'; cursor: pointer; transition: transform .15s, opacity .15s;
    }
    .adm-btn:disabled { opacity: .55; cursor: not-allowed; }
    .adm-btn-red    { background: #c91544; color: #fff; box-shadow: 0 4px 14px rgba(201,21,68,.28); }
    .adm-btn-red:hover:not(:disabled) { transform: translateY(-1px); }
    .adm-btn-ghost  { background: #faf8f5; border: 1px solid #ddd8ce; color: #14213d; }
    .adm-btn-ghost:hover { background: #f0ebe2; }
    .adm-btn-danger { background: #c91544; color: #fff; }
    .adm-btn-danger:hover:not(:disabled) { background: #a50f35; }

    /* ── Modal / Overlay ─────────────────────────────────────────────── */
    .adm-overlay {
      position: fixed; inset: 0; background: rgba(10,16,32,.52); backdrop-filter: blur(4px);
      z-index: 5000; display: flex; align-items: center; justify-content: center; padding: 20px;
    }
    .adm-modal {
      background: #fff; border-radius: 22px; width: 100%; max-width: 680px;
      max-height: 90vh; overflow-y: auto;
      box-shadow: 0 32px 80px rgba(10,16,32,.3);
      animation: modal-in .22s cubic-bezier(.16,1,.3,1);
    }
    .adm-confirm {
      background: #fff; border-radius: 18px; padding: 32px; max-width: 420px;
      box-shadow: 0 24px 60px rgba(10,16,32,.25);
      animation: modal-in .2s ease;
    }
    .adm-confirm h3 { margin: 0 0 10px; font: 700 20px 'Space Grotesk'; color: #14213d; }
    .adm-confirm p  { margin: 0 0 24px; color: #5d6d84; font-size: 14px; line-height: 1.55; }
    @keyframes modal-in { from { opacity: 0; transform: scale(.96) translateY(8px); } to { opacity: 1; transform: none; } }

    .adm-modal-head {
      display: flex; justify-content: space-between; align-items: center;
      padding: 22px 26px 18px; border-bottom: 1px solid #ede9e0;
    }
    .adm-modal-head h2 { margin: 0; font: 700 20px 'Space Grotesk'; color: #14213d; }
    .adm-modal-close {
      width: 32px; height: 32px; border-radius: 8px; border: 1px solid #ddd8ce;
      background: #faf8f5; color: #8991a0; font-size: 18px; line-height: 1;
      cursor: pointer; display: grid; place-items: center;
    }
    .adm-modal-close:hover { background: #f0ebe2; color: #14213d; }
    .adm-modal-foot {
      display: flex; justify-content: flex-end; gap: 10px;
      padding: 18px 26px 22px; border-top: 1px solid #ede9e0; margin-top: 4px;
    }

    /* ── Form ────────────────────────────────────────────────────────── */
    .adm-form { padding: 22px 26px; display: flex; flex-direction: column; gap: 14px; }
    .adm-form label { display: flex; flex-direction: column; gap: 5px; font: 700 12px 'DM Sans'; color: #14213d; }
    .adm-form input, .adm-form select {
      border: 1px solid #ddd8ce; border-radius: 10px; padding: 10px 12px;
      font: 400 13px 'DM Sans'; color: #14213d; background: #faf8f5; outline: none;
      transition: border-color .15s;
    }
    .adm-form input:focus, .adm-form select:focus { border-color: #c91544; background: #fff; }
    .adm-form-2col { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .adm-form-checks { display: flex; gap: 20px; flex-wrap: wrap; }
    .adm-check { flex-direction: row !important; align-items: center; gap: 8px !important; font-weight: 500 !important; cursor: pointer; }
    .adm-check input { width: auto; accent-color: #c91544; }

    /* ── Settings tab ────────────────────────────────────────────────── */
    .adm-badge-green { background: rgba(19,168,138,.25); color: #07836b; }

    .st-card { }
    .st-card-head {
      display: flex; align-items: flex-start; gap: 14px; margin-bottom: 20px;
      padding-bottom: 20px; border-bottom: 1px solid #ede9e0;
    }
    .st-icon {
      width: 44px; height: 44px; border-radius: 12px; background: #fdf0f3;
      display: grid; place-items: center; flex-shrink: 0;
    }
    .st-card-head h3 { margin: 0 0 4px; font: 700 16px 'Space Grotesk'; color: #14213d; }
    .st-card-head p  { margin: 0; font-size: 13px; color: #5d6d84; line-height: 1.5; }
    .st-card-head h3 + p { margin-top: 3px; }

    .st-status-pill {
      flex-shrink: 0; margin-left: auto; padding: 4px 12px; border-radius: 99px;
      font: 700 11px 'DM Mono'; letter-spacing: .04em; white-space: nowrap;
    }
    .pill-on  { background: #13a88a18; color: #07836b; border: 1px solid #13a88a30; }
    .pill-off { background: #f0eee9; color: #9ca3af; border: 1px solid #e4dfd3; }

    .st-current-key {
      display: flex; align-items: center; gap: 8px;
      padding: 10px 14px; background: #f0faf8; border: 1px solid #13a88a30; border-radius: 10px;
      margin-bottom: 14px; font-size: 13px; color: #065a4a;
    }
    .st-current-key code { font: 700 12px 'DM Mono'; letter-spacing: .04em; color: #07836b; }
    .st-current-key .adm-icon-btn { margin-left: auto; }

    .st-form { }
    .st-form-row { display: flex; gap: 10px; align-items: stretch; }
    .st-input-wrap {
      flex: 1; display: flex; align-items: center; gap: 0;
      border: 1px solid #ddd8ce; border-radius: 11px; background: #faf8f5;
      overflow: hidden; transition: border-color .15s;
    }
    .st-input-wrap:focus-within { border-color: #c91544; background: #fff; }
    .st-key-icon { margin: 0 10px; color: #9ca3af; flex-shrink: 0; }
    .st-input {
      flex: 1; border: none; background: none; padding: 11px 0; font: 400 13px 'DM Mono';
      color: #14213d; outline: none; min-width: 0; letter-spacing: .04em;
    }
    .st-eye-btn {
      border: none; background: none; cursor: pointer; color: #9ca3af;
      padding: 0 12px; height: 100%; display: grid; place-items: center;
      transition: color .15s;
    }
    .st-eye-btn:hover { color: #14213d; }

    .st-success {
      display: flex; align-items: center; gap: 7px; margin-top: 10px;
      color: #07836b; font: 600 13px 'DM Sans';
    }

    .st-help {
      margin-top: 22px; padding: 18px 20px; background: #faf8f5;
      border: 1px solid #ede9e0; border-radius: 12px;
    }
    .st-help strong { display: block; font: 700 13px 'DM Sans'; color: #14213d; margin-bottom: 10px; }
    .st-help ol { margin: 0 0 12px; padding-left: 18px; }
    .st-help li { font-size: 13px; color: #5d6d84; line-height: 1.6; }
    .st-help a { color: #c91544; text-decoration: none; }
    .st-help a:hover { text-decoration: underline; }
    .st-help code { font: 600 12px 'DM Mono'; background: #edeae2; padding: 1px 5px; border-radius: 4px; }
    .st-note { margin: 0; font-size: 12px; color: #9ca3af; }

    .st-status-card h3 { margin: 0 0 16px; font: 700 15px 'Space Grotesk'; color: #14213d; }
    .st-provider-row { display: flex; flex-direction: column; gap: 10px; }
    .st-provider {
      display: flex; align-items: center; gap: 14px;
      padding: 14px 16px; border: 1px solid #ede9e0; border-radius: 12px;
      background: #faf8f5; transition: border-color .15s, background .15s;
    }
    .st-provider.active { border-color: #13a88a50; background: #f0faf8; }
    .st-prov-icon {
      width: 38px; height: 38px; border-radius: 10px; display: grid; place-items: center;
      font: 800 15px 'Space Grotesk'; flex-shrink: 0;
    }
    .st-groq   { background: #c91544; color: #fff; }
    .st-openai { background: #14213d; color: #fff; }
    .st-provider > div:nth-child(2) { flex: 1; }
    .st-provider strong { display: block; font: 700 13px 'DM Sans'; color: #14213d; }
    .st-provider span   { display: block; font: 400 12px 'DM Mono'; color: #8991a0; }
    .st-provider > .st-status-pill { margin-left: auto; }

    /* Model picker */
    .st-model-section {
      margin-top: 20px; padding-top: 20px; border-top: 1px solid #ede9e0;
    }
    .st-model-head {
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
      flex-wrap: wrap; margin-bottom: 12px;
    }
    .st-model-head strong { display: block; font: 700 13px 'DM Sans'; color: #14213d; margin-bottom: 3px; }
    .st-model-current {
      display: inline-block; font: 600 12px 'DM Mono'; color: #07836b;
      background: #f0faf8; border: 1px solid #13a88a30; border-radius: 6px; padding: 2px 8px;
    }
    .st-model-auto { color: #8991a0; background: #f5f3ef; border-color: #ddd8ce; }
    .st-model-hint { margin: 0 0 10px; font-size: 12px; color: #8991a0; }
    .st-model-grid { display: flex; flex-wrap: wrap; gap: 8px; }
    .st-model-chip {
      display: inline-flex; align-items: center; gap: 6px;
      padding: 6px 12px; border-radius: 8px; border: 1px solid #ddd8ce;
      background: #faf8f5; font: 500 12px 'DM Mono'; color: #5d6d84; cursor: pointer;
      transition: border-color .15s, background .15s, color .15s;
    }
    .st-model-chip:hover:not(:disabled) { border-color: #c91544; color: #c91544; background: #fdf0f3; }
    .st-model-chip-active { border-color: #13a88a !important; background: #f0faf8 !important; color: #07836b !important; }
    .st-model-chip:disabled { opacity: .55; cursor: not-allowed; }
    .st-chip-tick { font-size: 11px; font-weight: 700; }

    @media(max-width:860px) {
      .adm-root { grid-template-columns: 1fr; }
      .adm-sidebar { height: auto; position: static; flex-direction: row; flex-wrap: wrap; padding: 14px; gap: 8px; }
      .adm-logo { border-bottom: none; padding-bottom: 0; margin-bottom: 0; }
      .adm-nav { flex-direction: row; padding: 0; flex: unset; }
      .adm-back { margin: 0; }
      .ov-stat-grid { grid-template-columns: 1fr 1fr; }
      .ov-detail-row { grid-template-columns: 1fr; }
      .adm-form-2col { grid-template-columns: 1fr; }
      .ov-bg-grid { grid-template-columns: repeat(3,1fr); }
      .st-form-row { flex-direction: column; }
      .st-card-head { flex-wrap: wrap; }
    }
  `]
})
export class AdminComponent implements OnInit {
  private http = inject(HttpClient);
  private router = inject(Router);
  tab: 'overview' | 'users' | 'hospitals' | 'settings' = 'overview';

  // Overview
  overview: AdminOverview | null = null;
  loadingOverview = true;

  // Users
  users: AdminUser[] = [];
  loadingUsers = false;
  userSearch = '';
  donorCount() { return this.users.filter(u => u.hasDonorProfile).length; }
  get filteredUsers() {
    const q = this.userSearch.toLowerCase();
    return q ? this.users.filter(u =>
      (u.name || '').toLowerCase().includes(q) ||
      (u.email || '').toLowerCase().includes(q) ||
      (u.city || '').toLowerCase().includes(q) ||
      (u.bloodGroup || '').toLowerCase().includes(q)
    ) : this.users;
  }

  // Hospitals
  hospitals: AdminHospital[] = [];
  loadingHospitals = false;
  hospitalError = '';
  showModal = false;
  editingId: string | null = null;
  saving = false;
  saveError = '';
  deleteTarget: AdminHospital | null = null;
  form: HospitalForm = this.emptyForm();

  ngOnInit() {
    // Wait for the session check to settle, then redirect non-admins immediately
    if (authState.loaded()) {
      if (!isAdmin()) { this.router.navigate(['/']); return; }
      this.loadOverview();
    } else {
      // Poll briefly for auth state before deciding
      const check = setInterval(() => {
        if (!authState.loaded()) return;
        clearInterval(check);
        if (!isAdmin()) { this.router.navigate(['/']); return; }
        this.loadOverview();
      }, 100);
    }
  }

  loadOverview() {
    this.loadingOverview = true;
    this.http.get<AdminOverview>('/api/admin/overview').subscribe({
      next: d => { this.overview = d; this.loadingOverview = false; },
      error: () => this.loadingOverview = false
    });
  }

  loadUsers() {
    if (this.users.length) return;
    this.loadingUsers = true;
    this.http.get<AdminUser[]>('/api/admin/users').subscribe({
      next: u => { this.users = u; this.loadingUsers = false; },
      error: () => this.loadingUsers = false
    });
  }

  loadHospitals() {
    this.loadingHospitals = true;
    this.http.get<AdminHospital[]>('/api/hospitals').subscribe({
      next: h => { this.hospitals = h; this.loadingHospitals = false; },
      error: () => this.loadingHospitals = false
    });
  }

  openModal() { this.editingId = null; this.form = this.emptyForm(); this.saveError = ''; this.showModal = true; }
  closeModal() { this.showModal = false; this.saveError = ''; }

  editHospital(h: AdminHospital) {
    this.editingId = h.id;
    this.form = {
      name: h.name, kind: h.kind, city: h.city, area: h.area, address: h.address,
      phone: h.phone, emergencyPhone: h.emergencyPhone || '', mapsQuery: h.mapsQuery || '',
      services: h.services, bedsAvailable: h.bedsAvailable ?? null,
      oxygenAvailable: h.oxygenAvailable ?? false, verified: h.verified
    };
    this.saveError = '';
    this.showModal = true;
  }

  saveHospital() {
    this.saving = true; this.saveError = '';
    const payload = {
      ...this.form,
      emergencyPhone: this.form.emergencyPhone || null,
      mapsQuery: this.form.mapsQuery || null,
    };
    const req = this.editingId
      ? this.http.put<AdminHospital>(`/api/admin/hospitals/${this.editingId}`, payload)
      : this.http.post<AdminHospital>('/api/admin/hospitals', payload);
    req.subscribe({
      next: h => {
        if (this.editingId) {
          this.hospitals = this.hospitals.map(x => x.id === h.id ? h : x);
        } else {
          this.hospitals = [h, ...this.hospitals];
        }
        this.saving = false; this.showModal = false;
      },
      error: () => { this.saveError = 'Could not save. Check all required fields.'; this.saving = false; }
    });
  }

  confirmDelete(h: AdminHospital) { this.deleteTarget = h; }
  doDelete() {
    if (!this.deleteTarget) return;
    this.saving = true;
    this.http.delete(`/api/admin/hospitals/${this.deleteTarget.id}`).subscribe({
      next: () => {
        this.hospitals = this.hospitals.filter(h => h.id !== this.deleteTarget!.id);
        this.deleteTarget = null; this.saving = false;
      },
      error: () => { this.saving = false; this.deleteTarget = null; }
    });
  }

  // ── Settings ──────────────────────────────────────────────────────────────
  groqKeySet = false;
  maskedKey = '';
  newGroqKey = '';
  showGroqKey = false;
  settingSaving = false;
  settingError = '';
  settingSuccess = '';
  settingsLoaded = false;

  loadSettings() {
    if (this.settingsLoaded) return;
    this.http.get<{ key: string; value: string | null; isSet: boolean }>('/api/admin/settings').subscribe({
      next: s => {
        this.groqKeySet = s.isSet;
        this.maskedKey = s.value || '';
        this.settingsLoaded = true;
      },
      error: () => { this.settingsLoaded = true; }
    });
  }

  saveGroqKey() {
    if (!this.newGroqKey.trim()) return;
    this.settingSaving = true; this.settingError = ''; this.settingSuccess = '';
    this.http.put('/api/admin/settings/groq-api-key', { value: this.newGroqKey.trim() }).subscribe({
      next: () => {
        this.groqKeySet = true;
        this.maskedKey = this.maskKey(this.newGroqKey.trim());
        this.newGroqKey = '';
        this.showGroqKey = false;
        this.settingSaving = false;
        this.settingSuccess = 'Groq API key saved. Health AI will now use Groq.';
        this.settingsLoaded = false; // force refresh on next open
        setTimeout(() => this.settingSuccess = '', 4000);
      },
      error: () => { this.settingError = 'Could not save key. Please try again.'; this.settingSaving = false; }
    });
  }

  clearGroqKey() {
    this.settingSaving = true; this.settingError = ''; this.settingSuccess = '';
    this.http.delete('/api/admin/settings/groq-api-key').subscribe({
      next: () => {
        this.groqKeySet = false; this.maskedKey = '';
        this.settingSaving = false;
        this.settingSuccess = 'Groq key removed. Health AI will fall back to the managed proxy.';
        this.settingsLoaded = false;
        setTimeout(() => this.settingSuccess = '', 4000);
      },
      error: () => { this.settingError = 'Could not remove key.'; this.settingSaving = false; }
    });
  }

  // ── Model picker ───────────────────────────────────────────────────────────
  availableModels: string[] = [];
  activeModel = '';
  loadingModels = false;
  savingModel = false;
  modelsError = '';

  loadGroqModels() {
    this.loadingModels = true; this.modelsError = '';
    this.http.get<{ models: string[]; current: string | null }>('/api/admin/groq-models').subscribe({
      next: r => {
        this.availableModels = r.models;
        this.activeModel = r.current || '';
        this.loadingModels = false;
        if (!r.models.length) this.modelsError = 'No models returned. Check your API key is valid.';
      },
      error: () => { this.modelsError = 'Could not load models. Check your API key.'; this.loadingModels = false; }
    });
  }

  selectModel(model: string) {
    this.savingModel = true;
    this.http.put('/api/admin/settings/groq-model', { value: model }).subscribe({
      next: () => {
        this.activeModel = model;
        this.savingModel = false;
        this.settingSuccess = `Model set to ${model}. Health AI will use it now.`;
        setTimeout(() => this.settingSuccess = '', 4000);
      },
      error: () => { this.savingModel = false; }
    });
  }

  private maskKey(k: string): string {
    if (k.length <= 8) return '••••••••';
    return k.slice(0, 4) + '•'.repeat(k.length - 8) + k.slice(-4);
  }

  barPct(val: number, list: { count: number }[]) {
    const max = Math.max(...list.map(l => l.count), 1);
    return Math.round((val / max) * 100);
  }

  private emptyForm(): HospitalForm {
    return { name: '', kind: 'HOSPITAL', city: '', area: '', address: '', phone: '',
             emergencyPhone: '', mapsQuery: '', services: '', bedsAvailable: null,
             oxygenAvailable: false, verified: false };
  }
}

// Route-level auth guard — waits for the session check to finish, then
// redirects to /sign-in if the user is not authenticated.
const requireAuth = (): Promise<boolean | import('@angular/router').UrlTree> => {
  const router = inject(Router);
  // Already know the answer — return synchronously wrapped in a resolved promise
  if (authState.loaded()) {
    return Promise.resolve(authState.signedIn() ? true : router.createUrlTree(['/sign-in']));
  }
  // Session check is still in flight — poll every 40 ms until it settles or 6 s elapse
  return new Promise(resolve => {
    const deadline = Date.now() + 6000;
    const tick = () => {
      if (authState.loaded()) {
        resolve(authState.signedIn() ? true : router.createUrlTree(['/sign-in']));
      } else if (Date.now() >= deadline) {
        resolve(router.createUrlTree(['/sign-in']));
      } else {
        setTimeout(tick, 40);
      }
    };
    tick();
  });
};

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'sign-in', component: SignInPageComponent },
  { path: 'sign-in/**', component: SignInPageComponent },
  { path: 'sign-up', component: SignUpPageComponent },
  { path: 'sign-up/**', component: SignUpPageComponent },
  { path: 'dashboard',      component: DashboardComponent,    canActivate: [requireAuth] },
  { path: 'profile',        component: ProfileComponent,       canActivate: [requireAuth] },
  { path: 'donate-blood',   component: DonateBloodComponent,  canActivate: [requireAuth] },
  { path: 'donors',         component: DonorsComponent,        canActivate: [requireAuth] },
  { path: 'request-blood',  component: RequestBloodComponent,  canActivate: [requireAuth] },
  { path: 'requests',       component: RequestsComponent,      canActivate: [requireAuth] },
  { path: 'notifications',  component: NotificationsComponent, canActivate: [requireAuth] },
  { path: 'tickets',        component: TicketsComponent,       canActivate: [requireAuth] },
  { path: 'tickets/:id',    component: TicketDetailComponent,  canActivate: [requireAuth] },
  { path: 'match-rooms',           component: MatchRoomsComponent,  canActivate: [requireAuth] },
  { path: 'match-rooms/:roomId',   component: MatchRoomComponent,   canActivate: [requireAuth] },
  { path: 'assistant',       component: AssistantComponent,    canActivate: [requireAuth] },
  { path: 'health-assistant', component: AssistantComponent,   canActivate: [requireAuth] },
  { path: 'hospitals',      component: HospitalsComponent,     canActivate: [requireAuth] },
  { path: 'elder-care',     component: ElderCareComponent,     canActivate: [requireAuth] },
  { path: 'family',         component: FamilyComponent,        canActivate: [requireAuth] },
  { path: 'offline',        component: OfflineComponent,       canActivate: [requireAuth] },
  {
    path: 'admin',
    component: AdminComponent,
    canActivate: [requireAuth, () => {
      // If auth not yet loaded we let the component's own guard handle it
      if (!authState.loaded()) return true;
      if (isAdmin()) return true;
      return inject(Router).createUrlTree(['/']);
    }]
  },
  { path: '**', redirectTo: '' },
];
