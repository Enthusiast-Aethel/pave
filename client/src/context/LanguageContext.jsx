import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "pave_language";

const TRANSLATIONS = {
  English: {
    // Common
    back: "Back",
    cancel: "Cancel",
    save: "Save",
    update: "Update",
    updating: "Updating…",
    proceed: "Proceed",
    sending: "Sending…",
    please_wait: "Please wait…",
    show: "Show",
    hide: "Hide",
    enabled: "Enabled",
    disabled: "Disabled",

    // Preferences
    preferences: "Preferences",
    preferences_subtitle: "Language and how we keep in touch.",
    language_section: "Language",
    app_language: "App language",
    change_language: "Change Language",
    notifications_section: "Notifications",
    push_notifications: "Push notifications",
    push_on_desc: "On · confirmations and updates on your accounts",
    push_off_desc: "Off · confirmations muted",
    communications_section: "Communications",
    marketing_sms: "Marketing SMS",
    sms_on_desc: "On · occasional offers and fund news",
    sms_off_desc: "Off · promotional messages muted",
    alerts_notice:
      "You'll always receive transaction and security alerts — this only controls promotional messages.",

    // Profile
    my_profile: "My Profile",
    my_account: "My Account",
    my_account_sub: "Personal details, contacts, KYC",
    security: "Security",
    security_sub: "Password, biometrics, devices",
    preferences_sub: "Language, notifications",
    legal: "Legal",
    legal_sub: "Terms, privacy policy",
    log_out: "Log Out",
    log_out_title: "Log out?",
    log_out_body: "You will need to sign in again to see your accounts.",
    stay_signed_in: "Stay signed in",

    // My Account
    member_no: "Member No.",
    tab_personal: "Personal",
    tab_beneficiaries: "Beneficiaries",
    tab_bank: "Bank Details",
    full_name: "Full Name",
    id_number: "ID number",
    phone: "Phone",
    email_address: "Email Address",
    physical_address: "Physical Address",
    member_type: "Member type",
    single_member: "Single Member",
    member_since: "Member Since",
    edit_details_notice:
      "To change your personal details, send us an enquiry — we will verify it is you first.",
    no_beneficiaries: "No beneficiaries added yet",
    no_beneficiaries_sub: "Beneficiaries linked to your Pave account will appear here.",
    no_bank: "No bank account linked",
    no_bank_sub: "Add a payout or funding account when you are ready.",

    // Security
    security_subtitle: "How you sign in and keep your account safe.",
    fingerprint_unlock: "Fingerprint unlock",
    fingerprint_sub: "Sign in with a touch of the sensor",
    require_otp: "Require OTP after biometric login",
    require_otp_sub: "Ask for a one-time code after biometrics",
    change_password_title: "Change Password",
    change_password_sub: "Update your sign-in password",

    // Change Password
    change_your_password: "Change your password",
    change_your_password_sub: "Pick something strong you haven't used before.",
    old_password: "Old Password",
    old_password_placeholder: "Enter your current password",
    new_password: "New Password",
    new_password_placeholder: "At least 8 characters",
    confirm_new_password: "Confirm New Password",
    confirm_new_password_placeholder: "Type it once more",
    rule_length: "8+ characters",
    rule_case: "Upper & lower case",
    rule_number: "A number",
    rule_match: "Passwords match",
    password_updated: "Password updated.",
    password_update_error: "Could not update password. Try again.",

    // Auth
    sign_in: "Sign In",
    create_account: "Create Account",
    account_type: "Account Type",
    member: "MEMBER",
    new_member: "NEW MEMBER",
    your_name: "Your name",
    email: "Email",
    password: "Password",
    password_hint: "At least 8 characters.",
    forgot_password: "Forgot Password?",
    already_have_account: "Already have an account?",
    dont_have_account: "Don’t have an account?",
    sign_in_link: "Sign in to your Pave account",
    create_account_link: "Create a free Pave account",
    err_enter_name: "Enter your name",
    err_enter_email: "Enter your email",
    err_enter_password: "Enter your password",
    err_password_min: "Password must be at least 8 characters",
    err_server: "Could not reach the server",

    // Forgot Password
    reset_password_title: "Reset your password",
    reset_password_sub: "Enter your details and we will send you a reset link.",
    err_enter_email_address: "Enter your email address",
    reset_sent_title: "Check your email",
    reset_sent_body: "If that email exists, a reset link has been sent.",
    reset_send_error: "Could not send reset link. Please try again.",
    send_another_link: "Send another link",
    back_to_sign_in: "Back to Sign In",
    remember_password: "Remember your password?",

    // Legal
    legal_subtitle: "The agreements that govern your account.",
    privacy_policy: "Privacy Policy",
    terms_and_conditions: "Terms and Conditions",
    privacy_notice: "Privacy Notice",
    privacy_intro:
      "Pave is committed to protecting your personal and financial data in accordance with applicable data protection laws, including Kenya's Data Protection Act, 2019.",
    your_rights: "Your Rights",
    right_1: "Know what personal data is collected and how it is used.",
    right_2: "Request access to or correction of your personal data.",
    right_3: "Request deletion of your account data where applicable.",
    right_4: "Object to promotional communications at any time.",
    how_we_use: "How We Use Your Data",
    how_we_use_body:
      "We store only the information needed to display your budgets, transactions, bills, goals, and account statements securely.",
    terms_intro:
      "By using Pave, you agree to keep your login credentials confidential and to provide accurate information when creating your account.",
    account_resp: "Account Responsibility",
    account_resp_body:
      "You are responsible for activity performed under your account and for reviewing your recorded transactions and budgets.",
    service_changes: "Service Changes",
    service_changes_body:
      "We may update features and these terms periodically to improve security and usability.",
  },
  Swahili: {
    // Common
    back: "Rudi",
    cancel: "Ghairi",
    save: "Hifadhi",
    update: "Sasisha",
    updating: "Inasasisha…",
    proceed: "Endelea",
    sending: "Inatuma…",
    please_wait: "Tafadhali subiri…",
    show: "Onyesha",
    hide: "Ficha",
    enabled: "Imewashwa",
    disabled: "Imezimwa",

    // Preferences
    preferences: "Mapendeleo",
    preferences_subtitle: "Lugha na jinsi tunavyowasiliana nawe.",
    language_section: "Lugha",
    app_language: "Lugha ya programu",
    change_language: "Badilisha Lugha",
    notifications_section: "Arifa",
    push_notifications: "Arifa za papo hapo",
    push_on_desc: "Imewashwa · uthibitisho na masasisho ya akaunti yako",
    push_off_desc: "Imezimwa · uthibitisho umenyamazwa",
    communications_section: "Mawasiliano",
    marketing_sms: "SMS za matangazo",
    sms_on_desc: "Imewashwa · ofa za mara kwa mara na habari za mfuko",
    sms_off_desc: "Imezimwa · ujumbe wa matangazo umezimwa",
    alerts_notice:
      "Utapokea arifa za miamala na usalama kila wakati — hili hudhibiti ujumbe wa matangazo pekee.",

    // Profile
    my_profile: "Wasifu Wangu",
    my_account: "Akaunti Yangu",
    my_account_sub: "Maelezo binafsi, mawasiliano, KYC",
    security: "Usalama",
    security_sub: "Nenosiri, bayometriki, vifaa",
    preferences_sub: "Lugha, arifa",
    legal: "Kisheria",
    legal_sub: "Sheria na masharti, sera ya faragha",
    log_out: "Toka",
    log_out_title: "Uondoke?",
    log_out_body: "Utahitaji kuingia tena ili kuona akaunti zako.",
    stay_signed_in: "Endelea kuingia",

    // My Account
    member_no: "Namba ya Mwanachama",
    tab_personal: "Binafsi",
    tab_beneficiaries: "Wanufaika",
    tab_bank: "Maelezo ya Benki",
    full_name: "Jina Kamili",
    id_number: "Namba ya Kitambulisho",
    phone: "Simu",
    email_address: "Barua Pepe",
    physical_address: "Anuani ya Makazi",
    member_type: "Aina ya uanachama",
    single_member: "Mwanachama Mmoja",
    member_since: "Mwanachama Tangu",
    edit_details_notice:
      "Ili kubadilisha maelezo yako binafsi, tutumie ombi — tutathibitisha ni wewe kwanza.",
    no_beneficiaries: "Hakuna wanufaika walioongezwa",
    no_beneficiaries_sub: "Wanufaika waliounganishwa na akaunti yako ya Pave wataonekana hapa.",
    no_bank: "Hakuna akaunti ya benki iliyounganishwa",
    no_bank_sub: "Ongeza akaunti ya malipo au kuweka fedha ukiwa tayari.",

    // Security
    security_subtitle: "Jinsi unavyoingia na kuweka akaunti yako salama.",
    fingerprint_unlock: "Kufungua kwa alama ya kidole",
    fingerprint_sub: "Ingia kwa kugusa kihisi",
    require_otp: "Hitaji OTP baada ya bayometriki",
    require_otp_sub: "Omba namba ya mara moja baada ya bayometriki",
    change_password_title: "Badilisha Nenosiri",
    change_password_sub: "Sasisha nenosiri lako la kuingia",

    // Change Password
    change_your_password: "Badilisha nenosiri lako",
    change_your_password_sub: "Chagua nenosiri imara ambalo hujawahi kulitumia.",
    old_password: "Nenosiri la Zamani",
    old_password_placeholder: "Weka nenosiri lako la sasa",
    new_password: "Nenosiri Jipya",
    new_password_placeholder: "Angalau herufi 8",
    confirm_new_password: "Thibitisha Nenosiri Jipya",
    confirm_new_password_placeholder: "Liandike tena",
    rule_length: "Herufi 8+",
    rule_case: "Herufi kubwa na ndogo",
    rule_number: "Namba",
    rule_match: "Manenosiri yamefanana",
    password_updated: "Nenosiri limesasishwa.",
    password_update_error: "Imeshindikana kusasisha nenosiri. Jaribu tena.",

    // Auth
    sign_in: "Ingia",
    create_account: "Fungua Akaunti",
    account_type: "Aina ya Akaunti",
    member: "MWANACHAMA",
    new_member: "MWANACHAMA MPYA",
    your_name: "Jina lako",
    email: "Barua pepe",
    password: "Nenosiri",
    password_hint: "Angalau herufi 8.",
    forgot_password: "Umesahau nenosiri?",
    already_have_account: "Tayari una akaunti?",
    dont_have_account: "Huna akaunti?",
    sign_in_link: "Ingia kwenye akaunti yako ya Pave",
    create_account_link: "Fungua akaunti ya Pave bure",
    err_enter_name: "Weka jina lako",
    err_enter_email: "Weka barua pepe yako",
    err_enter_password: "Weka nenosiri lako",
    err_password_min: "Nenosiri lazima liwe na angalau herufi 8",
    err_server: "Haikuweza kuunganisha na seva",

    // Forgot Password
    reset_password_title: "Weka upya nenosiri lako",
    reset_password_sub: "Weka maelezo yako na tutakutumia kiungo cha kuweka upya.",
    err_enter_email_address: "Weka barua pepe yako",
    reset_sent_title: "Angalia barua pepe yako",
    reset_sent_body: "Ikiwa barua pepe hiyo ipo, kiungo cha kuweka upya kimetumwa.",
    reset_send_error: "Imeshindikana kutuma kiungo. Tafadhali jaribu tena.",
    send_another_link: "Tuma kiungo kingine",
    back_to_sign_in: "Rudi Kuingia",
    remember_password: "Unakumbuka nenosiri lako?",

    // Legal
    legal_subtitle: "Makubaliano yanayosimamia akaunti yako.",
    privacy_policy: "Sera ya Faragha",
    terms_and_conditions: "Sheria na Masharti",
    privacy_notice: "Ilani ya Faragha",
    privacy_intro:
      "Pave imejitolea kulinda data yako binafsi na ya kifedha kwa mujibu wa sheria za ulinzi wa data, ikijumuisha Sheria ya Ulinzi wa Data ya Kenya ya 2019.",
    your_rights: "Haki Zako",
    right_1: "Kujua ni data gani binafsi inayokusanywa na jinsi inavyotumika.",
    right_2: "Kuomba kufikia au kurekebisha data yako binafsi.",
    right_3: "Kuomba kufutwa kwa data ya akaunti yako inapohitajika.",
    right_4: "Kukataa mawasiliano ya matangazo wakati wowote.",
    how_we_use: "Jinsi Tunavyotumia Data Yako",
    how_we_use_body:
      "Tunahifadhi tu taarifa zinazohitajika kuonyesha bajeti, miamala, bili, malengo, na taarifa za akaunti yako kwa usalama.",
    terms_intro:
      "Kwa kutumia Pave, unakubali kuweka siri taarifa zako za kuingia na kutoa taarifa sahihi unapofungua akaunti.",
    account_resp: "Wajibu wa Akaunti",
    account_resp_body:
      "Una wajibu kwa shughuli zote zinazofanywa kupitia akaunti yako na kwa kukagua miamala na bajeti zako.",
    service_changes: "Mabadiliko ya Huduma",
    service_changes_body:
      "Tunaweza kusasisha vipengele na masharti haya mara kwa mara ili kuboresha usalama na matumizi.",
  },
};

const LanguageContext = createContext(null);

function normalizeLang(value) {
  return value === "Swahili" ? "Swahili" : "English";
}

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY) || localStorage.getItem("pave_language");
    return normalizeLang(saved);
  });

  const setLanguage = useCallback((nextLang) => {
    const normalized = normalizeLang(nextLang);
    setLanguageState(normalized);
    localStorage.setItem(STORAGE_KEY, normalized);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language === "Swahili" ? "sw" : "en";
  }, [language]);

  const t = useCallback(
    (key, fallback) => {
      const dict = TRANSLATIONS[language] || TRANSLATIONS.English;
      return dict[key] ?? TRANSLATIONS.English[key] ?? fallback ?? key;
    },
    [language]
  );

  const value = useMemo(
    () => ({
      language,
      isSwahili: language === "Swahili",
      setLanguage,
      t,
    }),
    [language, setLanguage, t]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
}