import { Injectable, computed, signal } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type LanguageCode = 'hi' | 'en' | 'bn' | 'mr' | 'gu' | 'ta' | 'te';

const LANGUAGE_KEY = 'udhar.language.v1';

const LANGUAGE_LOCALE_MAP: Record<LanguageCode, string> = {
  hi: 'hi-IN',
  en: 'en-IN',
  bn: 'bn-IN',
  mr: 'mr-IN',
  gu: 'gu-IN',
  ta: 'ta-IN',
  te: 'te-IN',
};

const TRANSLATIONS: Record<LanguageCode, Record<string, string>> = {
  hi: {
    'app.name': 'उधा₹Pe',
    'dashboard.title': 'उधा₹Pe',
    'dashboard.totalCustomers': 'कुल ग्राहक',
    'dashboard.totalUdhar': 'कुल उधार',
    'dashboard.viewCustomers': 'ग्राहक देखें',
    'dashboard.addCustomer': 'नया ग्राहक जोड़ें',
    'dashboard.info': 'अपने सभी ग्राहकों का उधार खाता यहां प्रबंधित करें।',
    'customers.title': 'ग्राहक',
    'customers.search': 'ग्राहक खोजें...',
    'customers.add': 'नया ग्राहक जोड़ें',
    'customers.emptyTitle': 'कोई ग्राहक नहीं',
    'customers.emptySubtitle': 'नया ग्राहक जोड़ने के लिए नीचे बटन दबाएं',
    'customers.name': 'नाम *',
    'customers.mobile': 'मोबाइल नंबर (वैकल्पिक)',
    'customers.addSubmit': 'जोड़ें',
    'customers.delete': 'हटाएं',
    'customers.nameError': 'नाम कम से कम 2 अक्षर होना चाहिए',
    'customers.mobileError': 'सही 10 अंकों का नंबर दर्ज करें',
    'customers.uploadPhoto': 'फोटो अपलोड करें',
    'customers.changePhoto': 'फोटो बदलें',
    'customers.photoProcessing': 'फोटो तैयार हो रही है...',
    'customers.photoOptimized': 'फोटो ऑटो-crop और compress हो गई है।',
    'customers.photoProcessError': 'फोटो प्रोसेस नहीं हो पाई, दूसरी फोटो चुनें।',
    'customers.lastPrefix': 'आखिरी:',
    'customers.noTransactionYet': 'अभी कोई लेनदेन नहीं',
    'transactions.credit': 'उधार',
    'transactions.payment': 'भुगतान',
    'transactions.type': 'लेनदेन का प्रकार',
    'transactions.amount': 'राशि *',
    'transactions.date': 'तारीख',
    'transactions.note': 'नोट (वैकल्पिक)',
    'transactions.save': 'सेव करें',
    'transactions.requiredAmount': 'राशि आवश्यक है',
    'transactions.fullLedger': 'पूरा हिसाब देखें',
    'theme.toggle': 'थीम बदलें',
    'transactions.modalTitle': 'लेनदेन',
    'transactions.modalAddTitle': 'लेनदेन जोड़ें',
    'transactions.balance': 'बाकी:',
    'alerts.deleteCustomerHeader': 'हटाएं?',
    'alerts.deleteCustomerMessage': 'क्या आप {{name}} को हटाना चाहते हैं?',
    'alerts.deleteCustomerHardConfirm': 'यह ग्राहक और उसका पूरा हिसाब हमेशा के लिए हट जाएगा।',
    'alerts.no': 'नहीं',
    'alerts.yesDelete': 'हाँ, हटाएं',
    'alerts.deleteTransactionMessage': 'क्या आप यह लेनदेन हटाना चाहते हैं?',
    'detail.totalBalance': 'कुल उधार',
    'detail.name': 'नाम',
    'detail.mobile': 'मोबाइल नंबर',
    'detail.totalCredit': 'कुल उधार लिया',
    'detail.totalPayment': 'कुल भुगतान',
    'detail.addTransaction': 'लेनदेन जोड़ें',
    'detail.sendReminder': 'रिमाइंडर भेजें',
    'detail.fullLedger': 'पूरा हिसाब',
    'detail.subtitle': 'यहां दिखेगा कब क्या लिया, कब भुगतान किया और हर एंट्री के बाद कितना बाकी बचा।',
    'detail.search': 'हिसाब में खोजें...',
    'detail.all': 'सभी',
    'detail.what': 'क्या:',
    'detail.when': 'कब:',
    'detail.balanceAfter': 'इस एंट्री के बाद बाकी:',
    'detail.noTransactions': 'कोई लेनदेन नहीं',
    'detail.noTransactionsSubtitle': "'लेनदेन जोड़ें' दबाकर शुरू करें",
    'detail.noMatch': 'कोई मिलान नहीं मिला',
    'detail.noMatchSubtitle': 'खोज या फ़िल्टर बदलकर फिर देखें',
    'ledger.creditAction': 'उधार लिया',
    'ledger.paymentAction': 'भुगतान किया',
    'ledger.creditFallback': 'सामान/उधार एंट्री',
    'ledger.paymentFallback': 'भुगतान एंट्री',
  },
  en: {
    'app.name': 'Udha₹Pe',
    'dashboard.title': 'Udha₹Pe',
    'dashboard.totalCustomers': 'Total Customers',
    'dashboard.totalUdhar': 'Total Credit',
    'dashboard.viewCustomers': 'View Customers',
    'dashboard.addCustomer': 'Add New Customer',
    'dashboard.info': 'Manage all your customer credit accounts in one place.',
    'customers.title': 'Customers',
    'customers.search': 'Search customer...',
    'customers.add': 'Add New Customer',
    'customers.emptyTitle': 'No customers yet',
    'customers.emptySubtitle': 'Tap the button below to add your first customer',
    'customers.name': 'Name *',
    'customers.mobile': 'Mobile Number (Optional)',
    'customers.addSubmit': 'Add',
    'customers.delete': 'Delete',
    'customers.nameError': 'Name must be at least 2 characters',
    'customers.mobileError': 'Enter a valid 10-digit number',
    'customers.uploadPhoto': 'Upload Photo',
    'customers.changePhoto': 'Change Photo',
    'customers.photoProcessing': 'Preparing photo...',
    'customers.photoOptimized': 'Photo auto-cropped and compressed.',
    'customers.photoProcessError': 'Unable to process photo. Please try another image.',
    'customers.lastPrefix': 'Last:',
    'customers.noTransactionYet': 'No transactions yet',
    'transactions.credit': 'Credit',
    'transactions.payment': 'Payment',
    'transactions.type': 'Transaction Type',
    'transactions.amount': 'Amount *',
    'transactions.date': 'Date',
    'transactions.note': 'Note (Optional)',
    'transactions.save': 'Save',
    'transactions.requiredAmount': 'Amount is required',
    'transactions.fullLedger': 'View Full Ledger',
    'theme.toggle': 'Toggle Theme',
    'transactions.modalTitle': 'Transaction',
    'transactions.modalAddTitle': 'Add Transaction',
    'transactions.balance': 'Balance:',
    'alerts.deleteCustomerHeader': 'Delete?',
    'alerts.deleteCustomerMessage': 'Do you want to delete {{name}}?',
    'alerts.deleteCustomerHardConfirm': 'This will permanently delete customer and full ledger history.',
    'alerts.no': 'No',
    'alerts.yesDelete': 'Yes, Delete',
    'alerts.deleteTransactionMessage': 'Do you want to delete this transaction?',
    'detail.totalBalance': 'Total Balance',
    'detail.name': 'Name',
    'detail.mobile': 'Mobile Number',
    'detail.totalCredit': 'Total Credit',
    'detail.totalPayment': 'Total Payment',
    'detail.addTransaction': 'Add Transaction',
    'detail.sendReminder': 'Send Reminder',
    'detail.fullLedger': 'Full Ledger',
    'detail.subtitle': 'Track what was taken, when paid, and running balance after each entry.',
    'detail.search': 'Search ledger...',
    'detail.all': 'All',
    'detail.what': 'What:',
    'detail.when': 'When:',
    'detail.balanceAfter': 'Balance after entry:',
    'detail.noTransactions': 'No transactions yet',
    'detail.noTransactionsSubtitle': "Tap 'Add Transaction' to start",
    'detail.noMatch': 'No matching entry found',
    'detail.noMatchSubtitle': 'Try changing search or filter',
    'ledger.creditAction': 'Credit Added',
    'ledger.paymentAction': 'Payment Received',
    'ledger.creditFallback': 'Credit entry',
    'ledger.paymentFallback': 'Payment entry',
  },
  bn: {
    'app.name': 'উধা₹Pe',
    'dashboard.title': 'উধা₹Pe',
    'dashboard.totalCustomers': 'মোট গ্রাহক',
    'dashboard.totalUdhar': 'মোট বাকি',
    'dashboard.viewCustomers': 'গ্রাহক দেখুন',
    'dashboard.addCustomer': 'নতুন গ্রাহক যোগ করুন',
    'dashboard.info': 'সব গ্রাহকের বাকির হিসাব এক জায়গায় রাখুন।',
    'customers.title': 'গ্রাহক',
    'customers.search': 'গ্রাহক খুঁজুন...',
    'customers.add': 'নতুন গ্রাহক যোগ করুন',
    'transactions.credit': 'উধার',
    'transactions.payment': 'পেমেন্ট',
    'transactions.save': 'সেভ করুন',
    'detail.fullLedger': 'সম্পূর্ণ হিসাব',
    'detail.addTransaction': 'লেনদেন যোগ করুন',
    'detail.sendReminder': 'রিমাইন্ডার পাঠান',
    'detail.all': 'সব',
  },
  mr: {
    'app.name': 'उधा₹Pe',
    'dashboard.title': 'उधा₹Pe',
    'dashboard.totalCustomers': 'एकूण ग्राहक',
    'dashboard.totalUdhar': 'एकूण उधार',
    'dashboard.viewCustomers': 'ग्राहक पाहा',
    'dashboard.addCustomer': 'नवा ग्राहक जोडा',
    'dashboard.info': 'सर्व ग्राहकांचे उधारी खाते इथे सांभाळा.',
    'customers.title': 'ग्राहक',
    'customers.search': 'ग्राहक शोधा...',
    'customers.add': 'नवा ग्राहक जोडा',
    'transactions.credit': 'उधार',
    'transactions.payment': 'पेमेंट',
    'transactions.save': 'सेव्ह करा',
    'detail.fullLedger': 'पूर्ण हिशोब',
    'detail.addTransaction': 'व्यवहार जोडा',
    'detail.sendReminder': 'रिमाइंडर पाठवा',
    'detail.all': 'सर्व',
  },
  gu: {
    'app.name': 'ઉધા₹Pe',
    'dashboard.title': 'ઉધા₹Pe',
    'dashboard.totalCustomers': 'કુલ ગ્રાહકો',
    'dashboard.totalUdhar': 'કુલ ઉધાર',
    'dashboard.viewCustomers': 'ગ્રાહકો જુઓ',
    'dashboard.addCustomer': 'નવો ગ્રાહક ઉમેરો',
    'dashboard.info': 'બધા ગ્રાહકોનું ઉધાર ખાતું અહીં સંભાળો.',
    'customers.title': 'ગ્રાહકો',
    'customers.search': 'ગ્રાહક શોધો...',
    'customers.add': 'નવો ગ્રાહક ઉમેરો',
    'transactions.credit': 'ઉધાર',
    'transactions.payment': 'ચુકવણી',
    'transactions.save': 'સેવ કરો',
    'detail.fullLedger': 'પૂર્ણ હિસાબ',
    'detail.addTransaction': 'લેણદેણ ઉમેરો',
    'detail.sendReminder': 'રિમાઇન્ડર મોકલો',
    'detail.all': 'બધા',
  },
  ta: {
    'app.name': 'உதா₹Pe',
    'dashboard.title': 'உதா₹Pe',
    'dashboard.totalCustomers': 'மொத்த வாடிக்கையாளர்கள்',
    'dashboard.totalUdhar': 'மொத்த பாக்கி',
    'dashboard.viewCustomers': 'வாடிக்கையாளர்கள்',
    'dashboard.addCustomer': 'புதிய வாடிக்கையாளர்',
    'dashboard.info': 'அனைத்து கடன் கணக்கையும் ஒரே இடத்தில் நிர்வகிக்கவும்.',
    'customers.title': 'வாடிக்கையாளர்கள்',
    'customers.search': 'வாடிக்கையாளர் தேடுங்கள்...',
    'customers.add': 'புதிய வாடிக்கையாளர் சேர்க்கவும்',
    'transactions.credit': 'கடன்',
    'transactions.payment': 'கட்டணம்',
    'transactions.save': 'சேமிக்கவும்',
    'detail.fullLedger': 'முழு கணக்கு',
    'detail.addTransaction': 'பரிவர்த்தனை சேர்க்கவும்',
    'detail.sendReminder': 'நினைவூட்டல் அனுப்பு',
    'detail.all': 'அனைத்தும்',
  },
  te: {
    'app.name': 'ఉధా₹Pe',
    'dashboard.title': 'ఉధా₹Pe',
    'dashboard.totalCustomers': 'మొత్తం కస్టమర్లు',
    'dashboard.totalUdhar': 'మొత్తం బాకీ',
    'dashboard.viewCustomers': 'కస్టమర్లు చూడండి',
    'dashboard.addCustomer': 'కొత్త కస్టమర్ జోడించండి',
    'dashboard.info': 'అన్ని కస్టమర్ల ఉధార ఖాతాను ఒకేచోట నిర్వహించండి.',
    'customers.title': 'కస్టమర్లు',
    'customers.search': 'కస్టమర్ వెతకండి...',
    'customers.add': 'కొత్త కస్టమర్ జోడించండి',
    'transactions.credit': 'ఉధార',
    'transactions.payment': 'చెల్లింపు',
    'transactions.save': 'సేవ్ చేయండి',
    'detail.fullLedger': 'పూర్తి లెక్క',
    'detail.addTransaction': 'లావాదేవీ జోడించండి',
    'detail.sendReminder': 'రిమైండర్ పంపండి',
    'detail.all': 'అన్ని',
  },
};

@Injectable({
  providedIn: 'root',
})
export class I18nService {
  readonly languages: Array<{ code: LanguageCode; label: string }> = [
    { code: 'hi', label: 'हिंदी' },
    { code: 'en', label: 'English' },
    { code: 'bn', label: 'বাংলা' },
    { code: 'mr', label: 'मराठी' },
    { code: 'gu', label: 'ગુજરાતી' },
    { code: 'ta', label: 'தமிழ்' },
    { code: 'te', label: 'తెలుగు' },
  ];

  readonly languageSignal = signal<LanguageCode>(this.loadLanguage());
  readonly localeSignal = computed(() => LANGUAGE_LOCALE_MAP[this.languageSignal()]);
  private readonly languageSubject = new BehaviorSubject<LanguageCode>(this.languageSignal());
  readonly language$ = this.languageSubject.asObservable();

  get currentLanguage(): LanguageCode {
    return this.languageSignal();
  }

  get currentLocale(): string {
    return this.localeSignal();
  }

  setLanguage(language: LanguageCode): void {
    this.languageSignal.set(language);
    this.languageSubject.next(language);
    localStorage.setItem(LANGUAGE_KEY, language);
  }

  t(key: string, params?: Record<string, string | number>): string {
    const languageDictionary = TRANSLATIONS[this.currentLanguage] || TRANSLATIONS.hi;
    const fallbackDictionary = TRANSLATIONS.en;
    let result = languageDictionary[key] || fallbackDictionary[key] || TRANSLATIONS.hi[key] || key;

    if (!params) {
      return result;
    }

    for (const [paramKey, paramValue] of Object.entries(params)) {
      result = result.split(`{{${paramKey}}}`).join(String(paramValue));
    }

    return result;
  }

  private loadLanguage(): LanguageCode {
    const saved = localStorage.getItem(LANGUAGE_KEY) as LanguageCode | null;
    if (saved && saved in LANGUAGE_LOCALE_MAP) {
      return saved;
    }

    return 'hi';
  }
}
