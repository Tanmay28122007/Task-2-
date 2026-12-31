/**
 * Complete English (en) and Hindi (hi) copy dictionary.
 * All tone is calm, kind, and plain-language.
 * Fictional school only: Greenfield International School, Jaipur.
 */

import type { AcademicYear, ClassOption, Language, PreferredTime } from './constants.ts';

export interface Translations {
  meta: {
    pageTitle: string;
  };
  header: {
    skipToForm: string;
    schoolShort: string;
    navAdmissions: string;
    navNotice: string;
    navAbout: string;
    langSwitchLabel: string;
    langEn: string;
    langHi: string;
  };
  hero: {
    eyebrow: string;
    title: string;
    subtitle: string;
    campusAlt: string;
    campusCaption: string;
    quickFacts: Array<{ label: string; value: string }>;
  };
  form: {
    formLabel: string;
    demoNote: string;
    steps: {
      1: { short: string; title: string; subtitle: string };
      2: { short: string; title: string; subtitle: string };
      3: { short: string; title: string; subtitle: string };
    };
    progressTemplate: string; // e.g. "Step {current} of {total}"
    requiredNote: string;
    optionalTag: string;
    errorSummaryTitle: string;
    errorSummarySingle: string;
    errorSummaryHint: string;
    fields: {
      childFirstName: {
        label: string;
        hint: string;
        placeholder: string;
      };
      classApplyingFor: {
        label: string;
        hint: string;
        placeholder: string;
      };
      academicYear: {
        label: string;
        hint: string;
        placeholder: string;
      };
      parentName: {
        label: string;
        hint: string;
        placeholder: string;
      };
      contactMethod: {
        legend: string;
        hint: string;
        emailOption: string;
        phoneOption: string;
      };
      contactEmail: {
        label: string;
        hint: string;
        placeholder: string;
      };
      contactPhone: {
        label: string;
        hint: string;
        placeholder: string;
      };
      preferredTime: {
        label: string;
        hint: string;
      };
      message: {
        label: string;
        hint: string;
        placeholder: string;
        counterTemplate: string;
      };
    };
    review: {
      heading: string;
      editButton: string;
      childRow: string;
      classRow: string;
      yearRow: string;
      parentRow: string;
      contactRow: string;
      timeRow: string;
      messageRow: string;
      notProvided: string;
    };
    notice: {
      heading: string;
      versionLabel: string;
      paragraphs: string[];
      noMarketingLine: string;
    };
    consent: {
      legend: string;
      hint: string;
      guardianLabel: string;
      guardianDetail: string;
      contactLabel: string;
      contactDetail: string;
      keepLabel: string;
      keepDetail: string;
    };
    buttons: {
      back: string;
      next: string;
      submit: string;
      submitting: string;
      startAnother: string;
    };
    errors: {
      childFirstNameRequired: string;
      childFirstNameTooShort: string;
      childFirstNameTooLong: string;
      classRequired: string;
      academicYearRequired: string;
      parentNameRequired: string;
      parentNameTooShort: string;
      parentNameTooLong: string;
      emailRequired: string;
      emailInvalid: string;
      phoneRequired: string;
      phoneInvalid: string;
      messageTooLong: string;
      guardianRequired: string;
      consentContactRequired: string;
      consentKeepRequired: string;
      submitFailed: string;
    };
    success: {
      heading: string;
      body: string;
      referenceLabel: string;
      modeLabel: string;
      modeDummyValue: string;
      modeEndpointValue: string;
      whatWeRecorded: string;
      recordedItems: string[];
      draftNoticeNote: string;
    };
  };
  dataNoticeSection: {
    eyebrow: string;
    heading: string;
    intro: string;
    askHeading: string;
    askItems: Array<{ field: string; purpose: string; required: string }>;
    dontAskHeading: string;
    dontAskItems: string[];
    handlingHeading: string;
    handlingBody: string;
    toConfirmNote: string;
  };
  aboutSection: {
    eyebrow: string;
    heading: string;
    body: string;
    disclaimer: string;
  };
  footer: {
    schoolName: string;
    exerciseMeta: string;
    analyticsChoiceButton: string;
    links: {
      admissions: string;
      notice: string;
      about: string;
    };
  };
  banner: {
    regionLabel: string;
    heading: string;
    summary: string;
    detailsToggleShow: string;
    detailsToggleHide: string;
    detailsBody: string[];
    currentChoicePrefix: string;
    choiceUnset: string;
    choiceAccepted: string;
    choiceDeclined: string;
    acceptButton: string;
    declineButton: string;
    closeButton: string;
    savedAnnouncement: string;
  };
  classes: Record<ClassOption, string>;
  years: Record<AcademicYear, string>;
  times: Record<PreferredTime, string>;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    meta: {
      pageTitle: 'Greenfield International School, Jaipur — Admissions Enquiry',
    },
    header: {
      skipToForm: 'Skip to enquiry form',
      schoolShort: 'Greenfield International',
      navAdmissions: 'Admissions',
      navNotice: 'Data Notice',
      navAbout: 'About',
      langSwitchLabel: 'Choose language',
      langEn: 'EN',
      langHi: 'हिन्दी',
    },
    hero: {
      eyebrow: 'Jaipur · Nursery to Class 12',
      title: 'Ask about admissions for your child',
      subtitle:
        'A short, three-step enquiry form for families in India and abroad. We only ask for the essentials needed to reply to your question.',
      campusAlt: 'Sunlit sandstone courtyard with arches and green trees at Greenfield International School, Jaipur',
      campusCaption: 'Fictional campus illustration for Greenfield International School, Jaipur.',
      quickFacts: [
        { label: 'Time needed', value: 'About 2 minutes' },
        { label: 'Documents needed', value: 'None at enquiry stage' },
        { label: 'Reply window', value: '2 to 3 school days (draft)' },
      ],
    },
    form: {
      formLabel: 'Admissions enquiry form',
      demoNote: 'Demo mode is on. Nothing leaves this browser.',
      steps: {
        1: {
          short: 'Child details',
          title: 'About your child',
          subtitle: 'Share only your child’s first name, preferred class, and academic year.',
        },
        2: {
          short: 'How to reach you',
          title: 'Parent or guardian contact',
          subtitle: 'Pick just one way for our admissions desk to reply—either email or phone.',
        },
        3: {
          short: 'Notice & consent',
          title: 'Review and child-data consent',
          subtitle: 'Please read the short notice below and choose each box separately before sending.',
        },
      },
      progressTemplate: 'Step {current} of {total}',
      requiredNote: 'Fields marked with * are needed.',
      optionalTag: 'Optional',
      errorSummaryTitle: 'Please check {count} things before continuing',
      errorSummarySingle: 'Please check 1 thing before continuing',
      errorSummaryHint: 'Select any item below to jump straight to that field.',
      fields: {
        childFirstName: {
          label: 'Child’s first name',
          hint: 'First name only is enough at this stage. Please do not enter an ID number or full surname if you prefer not to.',
          placeholder: 'For example: Aarav',
        },
        classApplyingFor: {
          label: 'Class applying for',
          hint: 'Select any class from Nursery to Class 12.',
          placeholder: 'Choose a class',
        },
        academicYear: {
          label: 'Academic year',
          hint: 'Choose the year you are planning to join.',
          placeholder: 'Choose a year',
        },
        parentName: {
          label: 'Parent or guardian name',
          hint: 'Tell us how to address our reply.',
          placeholder: 'For example: Meera Sharma',
        },
        contactMethod: {
          legend: 'How should we reach you?',
          hint: 'Choose one option only. We do not ask for both.',
          emailOption: 'Email',
          phoneOption: 'Phone',
        },
        contactEmail: {
          label: 'Email address',
          hint: 'We will only write to answer this enquiry.',
          placeholder: 'name@example.com',
        },
        contactPhone: {
          label: 'Phone number',
          hint: 'Include country code if calling from outside India (for example +44 or +971).',
          placeholder: '+91 98000 00000',
        },
        preferredTime: {
          label: 'Preferred time to contact',
          hint: 'Helpful if you live in a different time zone or work during the day.',
        },
        message: {
          label: 'Short message',
          hint: 'Optional question about curriculum, transport, or visits. Please avoid sharing health, ID, or sensitive details here.',
          placeholder: 'For example: Could you share details about Class 4 admissions for a relocating family?',
          counterTemplate: '{used} / {max} characters',
        },
      },
      review: {
        heading: 'Quick check of your enquiry',
        editButton: 'Edit',
        childRow: 'Child’s first name',
        classRow: 'Class',
        yearRow: 'Academic year',
        parentRow: 'Parent or guardian',
        contactRow: 'Reply via',
        timeRow: 'Preferred time',
        messageRow: 'Message',
        notProvided: 'Not provided',
      },
      notice: {
        heading: 'Short child-data notice (draft)',
        versionLabel: 'Notice version',
        paragraphs: [
          'Greenfield International School, Jaipur (fictional) asks for this minimal information only so the admissions team can respond to your enquiry about a place for your child.',
          'We do not ask for ID numbers, religion, caste, photographs, or home address on this page. We do not run marketing messages or behaviour tracking inside this form.',
          'How long an enquiry is kept and the exact grievance contact details are drafts to be confirmed by the school before any real launch. Please read the full notes in the README.',
        ],
        noMarketingLine: 'Website analytics choice is completely separate and lives in the cookie/analytics bar at the bottom of the page.',
      },
      consent: {
        legend: 'Your confirmations (all boxes start unticked)',
        hint: 'Please tick each box only if you agree. None are pre-selected.',
        guardianLabel: 'I confirm I am the child’s parent or lawful guardian.',
        guardianDetail: 'Required because this enquiry relates to a child under 18.',
        contactLabel: 'I agree to be contacted about this admission enquiry.',
        contactDetail: 'Only via the single email or phone number you entered in Step 2.',
        keepLabel: 'I agree to the school keeping this enquiry for admissions follow-up.',
        keepDetail: 'Stored solely for answering this admission question (draft retention period: to be confirmed).',
      },
      buttons: {
        back: 'Back',
        next: 'Continue',
        submit: 'Send enquiry (demo)',
        submitting: 'Preparing summary…',
        startAnother: 'Start a new enquiry',
      },
      errors: {
        childFirstNameRequired: 'Please enter your child’s first name so we know who the enquiry is for.',
        childFirstNameTooShort: 'Please enter at least 2 letters for the child’s first name.',
        childFirstNameTooLong: 'Please keep the child’s first name under 60 characters.',
        classRequired: 'Please pick the class you are enquiring about.',
        academicYearRequired: 'Please choose the academic year.',
        parentNameRequired: 'Please share your name so we know how to address our reply.',
        parentNameTooShort: 'Please enter at least 2 letters for your name.',
        parentNameTooLong: 'Please keep your name under 80 characters.',
        emailRequired: 'Please enter an email address so we can reply to you.',
        emailInvalid: 'That email address looks incomplete. Try a format like name@example.com.',
        phoneRequired: 'Please enter a phone number so we can call or message you back.',
        phoneInvalid: 'Please enter a valid phone number with 7 to 15 digits.',
        messageTooLong: 'Please shorten your message to 400 characters or fewer.',
        guardianRequired: 'Please confirm that you are the parent or lawful guardian before sending.',
        consentContactRequired: 'Please tick the separate box agreeing to be contacted about this enquiry.',
        consentKeepRequired: 'Please tick the separate box agreeing to the school keeping this enquiry for follow-up.',
        submitFailed: 'We could not finish sending this enquiry right now. Nothing was lost—please try again.',
      },
      success: {
        heading: 'Thank you — demo enquiry recorded locally',
        body: 'In this practice version, nothing was sent to a server, stored in the page address, or printed to the browser console.',
        referenceLabel: 'Demo reference',
        modeLabel: 'Adapter mode',
        modeDummyValue: 'Dummy mode (no network request made)',
        modeEndpointValue: 'Endpoint mode',
        whatWeRecorded: 'What was checked',
        recordedItems: [
          'Parent or guardian confirmation ticked',
          'Separate permission to contact about admission ticked',
          'Separate permission to keep the enquiry for follow-up ticked',
          'No personal data added to the page URL or browser console',
        ],
        draftNoticeNote: 'This is a draft exercise on fictional facts. It is not a legal opinion and does not establish legal status.',
      },
    },
    dataNoticeSection: {
      eyebrow: 'Data minimization',
      heading: 'What we ask for — and what we leave out',
      intro:
        'An early admissions enquiry should stay light. Families should not have to hand over sensitive documents just to ask a question.',
      askHeading: 'Fields in this form',
      askItems: [
        { field: 'Child’s first name', purpose: 'To link the reply to the right enquiry', required: 'Required' },
        { field: 'Class applying for', purpose: 'To route the question to the right school wing', required: 'Required' },
        { field: 'Academic year', purpose: 'To check relevant term timelines', required: 'Required' },
        { field: 'Parent or guardian name', purpose: 'To address our reply politely', required: 'Required' },
        { field: 'Email or phone (one only)', purpose: 'One channel to answer your enquiry', required: 'Required' },
        { field: 'Preferred contact time', purpose: 'Respects work schedules and time zones', required: 'Optional' },
        { field: 'Short message', purpose: 'Space for a brief admissions question', required: 'Optional' },
      ],
      dontAskHeading: 'Intentionally not asked',
      dontAskItems: [
        'No Aadhaar, passport, or other ID numbers',
        'No religion or caste details',
        'No child or family photographs',
        'No residential home address',
      ],
      handlingHeading: 'Careful handling in this demo',
      handlingBody:
        'Form answers stay only in temporary page memory while you complete the three steps. Nothing is written into the page URL, nothing personal goes to the browser console, and the default submit adapter runs in dummy mode without making any network call.',
      toConfirmNote:
        'Before any real school uses a similar form, legal review is needed to confirm retention timelines, grievance contacts, and statutory obligations under Section 9 of the DPDP Act (to be confirmed).',
    },
    aboutSection: {
      eyebrow: 'About this kit',
      heading: 'Greenfield International School, Jaipur',
      body: 'Greenfield is a fictional school created for an internship front-end exercise (Ref. ASJi/HR/TASK/2026/026). Every school detail, class timeline, and sample name in this project is fictional.',
      disclaimer:
        'This kit offers a draft interface for review, not legal advice. Never treat a front-end form alone as proof of meeting legal obligations.',
    },
    footer: {
      schoolName: 'Greenfield International School, Jaipur',
      exerciseMeta: 'Fictional demo · Ref. ASJi/HR/TASK/2026/026',
      analyticsChoiceButton: 'Analytics choice',
      links: {
        admissions: 'Admissions',
        notice: 'Data Notice',
        about: 'About',
      },
    },
    banner: {
      regionLabel: 'Website analytics choice',
      heading: 'Analytics choice for this website',
      summary: 'Optional, off by default. Whether you accept or decline, the enquiry form works exactly the same.',
      detailsToggleShow: 'Details',
      detailsToggleHide: 'Hide details',
      detailsBody: [
        'This banner is reused from our Consent Banner Kit (Version 2) and is completely separate from the child-data consent step inside the enquiry form.',
        'In this demo, no real analytics script loads even if you accept. Your choice is saved locally only as a plain preference ("accepted" or "declined") with no personal identifiers.',
        'You can change or withdraw your choice at any time using the "Analytics choice" link in the footer.',
      ],
      currentChoicePrefix: 'Current setting:',
      choiceUnset: 'Not chosen yet (analytics is off)',
      choiceAccepted: 'Accepted (demo preference only)',
      choiceDeclined: 'Declined (analytics stays off)',
      acceptButton: 'Accept analytics',
      declineButton: 'Decline analytics',
      closeButton: 'Close',
      savedAnnouncement: 'Your analytics choice has been updated.',
    },
    classes: {
      nursery: 'Nursery',
      lkg: 'LKG (Lower KG)',
      ukg: 'UKG (Upper KG)',
      'class-1': 'Class 1',
      'class-2': 'Class 2',
      'class-3': 'Class 3',
      'class-4': 'Class 4',
      'class-5': 'Class 5',
      'class-6': 'Class 6',
      'class-7': 'Class 7',
      'class-8': 'Class 8',
      'class-9': 'Class 9',
      'class-10': 'Class 10',
      'class-11': 'Class 11',
      'class-12': 'Class 12',
    },
    years: {
      '2027-28': '2027–28',
      '2028-29': '2028–29',
    },
    times: {
      anytime: 'Any suitable time',
      morning: 'Morning (9:00 AM – 12:00 PM IST)',
      afternoon: 'Afternoon (12:00 PM – 4:00 PM IST)',
      evening: 'Evening (4:00 PM – 6:30 PM IST)',
    },
  },
  hi: {
    meta: {
      pageTitle: 'ग्रीनफ़ील्ड इंटरनेशनल स्कूल, जयपुर — प्रवेश पूछताछ',
    },
    header: {
      skipToForm: 'पूछताछ फ़ॉर्म पर जाएँ',
      schoolShort: 'ग्रीनफ़ील्ड इंटरनेशनल',
      navAdmissions: 'प्रवेश',
      navNotice: 'डेटा सूचना',
      navAbout: 'परिचय',
      langSwitchLabel: 'भाषा चुनें',
      langEn: 'EN',
      langHi: 'हिन्दी',
    },
    hero: {
      eyebrow: 'जयपुर · नर्सरी से कक्षा 12',
      title: 'अपने बच्चे के प्रवेश के बारे में पूछें',
      subtitle:
        'भारत और विदेश के परिवारों के लिए एक छोटा, तीन-चरण का पूछताछ फ़ॉर्म। हम केवल उतनी ही जानकारी माँगते हैं जितनी आपके प्रश्न का उत्तर देने के लिए आवश्यक है।',
      campusAlt: 'ग्रीनफ़ील्ड इंटरनेशनल स्कूल, जयपुर का धूप से रोशन बलुआ पत्थर का प्रांगण और हरे पेड़',
      campusCaption: 'ग्रीनफ़ील्ड इंटरनेशनल स्कूल, जयपुर का काल्पनिक परिसर चित्रण।',
      quickFacts: [
        { label: 'अनुमानित समय', value: 'लगभग 2 मिनट' },
        { label: 'दस्तावेज़', value: 'इस चरण में कोई नहीं' },
        { label: 'उत्तर की अवधि', value: '2 से 3 कार्यदिवस (ड्राफ़्ट)' },
      ],
    },
    form: {
      formLabel: 'प्रवेश पूछताछ फ़ॉर्म',
      demoNote: 'डेमो मोड चालू है। कोई भी जानकारी इस ब्राउज़र से बाहर नहीं भेजी जाती।',
      steps: {
        1: {
          short: 'बच्चे की जानकारी',
          title: 'बच्चे के बारे में',
          subtitle: 'केवल बच्चे का पहला नाम, पसंदीदा कक्षा और शैक्षणिक वर्ष चुनें।',
        },
        2: {
          short: 'संपर्क का तरीका',
          title: 'अभिभावक संपर्क विवरण',
          subtitle: 'उत्तर पाने के लिए केवल एक तरीका चुनें — ईमेल या फ़ोन।',
        },
        3: {
          short: 'सूचना व सहमति',
          title: 'समीक्षा और बाल-डेटा सहमति',
          subtitle: 'कृपया नीचे दी गई संक्षिप्त सूचना पढ़ें और भेजने से पहले प्रत्येक बॉक्स अलग से चुनें।',
        },
      },
      progressTemplate: 'चरण {current} / {total}',
      requiredNote: '* चिह्नित फ़ील्ड आवश्यक हैं।',
      optionalTag: 'वैकल्पिक',
      errorSummaryTitle: 'आगे बढ़ने से पहले कृपया {count} बातें जाँचें',
      errorSummarySingle: 'आगे बढ़ने से पहले कृपया 1 बात जाँचें',
      errorSummaryHint: 'सीधे उस फ़ील्ड पर जाने के लिए नीचे किसी भी पंक्ति को चुनें।',
      fields: {
        childFirstName: {
          label: 'बच्चे का पहला नाम',
          hint: 'इस चरण में केवल पहला नाम पर्याप्त है। कृपया कोई पहचान संख्या या पूरा उपनाम न लिखें।',
          placeholder: 'उदाहरण: आरव',
        },
        classApplyingFor: {
          label: 'किस कक्षा के लिए पूछताछ',
          hint: 'नर्सरी से कक्षा 12 तक कोई भी कक्षा चुनें।',
          placeholder: 'कक्षा चुनें',
        },
        academicYear: {
          label: 'शैक्षणिक वर्ष',
          hint: 'वह वर्ष चुनें जिसके लिए आप प्रवेश चाहते हैं।',
          placeholder: 'वर्ष चुनें',
        },
        parentName: {
          label: 'माता-पिता या अभिभावक का नाम',
          hint: 'हमें बताएँ कि उत्तर में आपको किस नाम से संबोधित करें।',
          placeholder: 'उदाहरण: मीरा शर्मा',
        },
        contactMethod: {
          legend: 'हम आपसे कैसे संपर्क करें?',
          hint: 'केवल एक विकल्प चुनें। हम दोनों नहीं माँगते।',
          emailOption: 'ईमेल',
          phoneOption: 'फ़ोन',
        },
        contactEmail: {
          label: 'ईमेल पता',
          hint: 'हम केवल इस पूछताछ का उत्तर देने के लिए ईमेल करेंगे।',
          placeholder: 'name@example.com',
        },
        contactPhone: {
          label: 'फ़ोन नंबर',
          hint: 'यदि आप भारत से बाहर हैं तो देश कोड भी जोड़ें (जैसे +44 या +971)।',
          placeholder: '+91 98000 00000',
        },
        preferredTime: {
          label: 'संपर्क के लिए पसंदीदा समय',
          hint: 'अलग टाइम ज़ोन या कार्यसमय होने पर यह सहायक है।',
        },
        message: {
          label: 'संक्षिप्त संदेश',
          hint: 'पाठ्यक्रम, परिवहन या स्कूल भ्रमण के बारे में कोई प्रश्न। कृपया स्वास्थ्य, पहचान या संवेदनशील जानकारी यहाँ न लिखें।',
          placeholder: 'उदाहरण: क्या आप कक्षा 4 में प्रवेश प्रक्रिया की जानकारी साझा कर सकते हैं?',
          counterTemplate: '{used} / {max} अक्षर',
        },
      },
      review: {
        heading: 'आपकी पूछताछ का संक्षिप्त विवरण',
        editButton: 'बदलें',
        childRow: 'बच्चे का पहला नाम',
        classRow: 'कक्षा',
        yearRow: 'शैक्षणिक वर्ष',
        parentRow: 'अभिभावक का नाम',
        contactRow: 'संपर्क माध्यम',
        timeRow: 'पसंदीदा समय',
        messageRow: 'संदेश',
        notProvided: 'दर्ज नहीं किया गया',
      },
      notice: {
        heading: 'संक्षिप्त बाल-डेटा सूचना (ड्राफ़्ट)',
        versionLabel: 'सूचना संस्करण',
        paragraphs: [
          'ग्रीनफ़ील्ड इंटरनेशनल स्कूल, जयपुर (काल्पनिक) यह सीमित जानकारी केवल इसलिए माँगता है ताकि प्रवेश टीम आपके बच्चे की प्रवेश पूछताछ का उत्तर दे सके।',
          'इस पृष्ठ पर आधार या अन्य पहचान संख्या, धर्म, जाति, फ़ोटोग्राफ़ या घर का पता नहीं माँगा जाता। इस फ़ॉर्म के भीतर कोई मार्केटिंग संदेश या व्यवहार ट्रैकिंग नहीं है।',
          'पूछताछ कितने समय तक रखी जाएगी और शिकायत संपर्क विवरण अभी ड्राफ़्ट हैं और किसी भी वास्तविक उपयोग से पहले स्कूल द्वारा पुष्ट किए जाने हैं। कृपया README में पूरे नोट्स पढ़ें।',
        ],
        noMarketingLine: 'वेबसाइट एनालिटिक्स का विकल्प पूरी तरह अलग है और पृष्ठ के नीचे स्थित बैनर में दिया गया है।',
      },
      consent: {
        legend: 'आपकी पुष्टि (सभी बॉक्स बिना टिक किए हुए शुरू होते हैं)',
        hint: 'केवल सहमति होने पर ही प्रत्येक बॉक्स को चुनें। कोई भी बॉक्स पहले से चुना हुआ नहीं है।',
        guardianLabel: 'मैं पुष्टि करता/करती हूँ कि मैं बच्चे का/की माता-पिता या विधिक अभिभावक हूँ।',
        guardianDetail: 'आवश्यक क्योंकि यह पूछताछ 18 वर्ष से कम आयु के बच्चे से संबंधित है।',
        contactLabel: 'मैं इस प्रवेश पूछताछ के संबंध में संपर्क किए जाने के लिए सहमत हूँ।',
        contactDetail: 'केवल चरण 2 में दिए गए एक ईमेल या फ़ोन नंबर के माध्यम से।',
        keepLabel: 'मैं प्रवेश फ़ॉलो-अप के लिए स्कूल द्वारा इस पूछताछ को सहेजने के लिए सहमत हूँ।',
        keepDetail: 'केवल इस प्रवेश प्रश्न का उत्तर देने के उद्देश्य से (अवधि: पुष्टि होनी शेष)।',
      },
      buttons: {
        back: 'पिछला',
        next: 'आगे बढ़ें',
        submit: 'पूछताछ भेजें (डेमो)',
        submitting: 'सारांश तैयार हो रहा है…',
        startAnother: 'नई पूछताछ शुरू करें',
      },
      errors: {
        childFirstNameRequired: 'कृपया बच्चे का पहला नाम लिखें ताकि हम समझ सकें कि पूछताछ किसके लिए है।',
        childFirstNameTooShort: 'कृपया बच्चे के पहले नाम में कम से कम 2 अक्षर लिखें।',
        childFirstNameTooLong: 'कृपया बच्चे का पहला नाम 60 अक्षरों से कम रखें।',
        classRequired: 'कृपया वह कक्षा चुनें जिसके बारे में आप पूछना चाहते हैं।',
        academicYearRequired: 'कृपया शैक्षणिक वर्ष चुनें।',
        parentNameRequired: 'कृपया अपना नाम लिखें ताकि हम आपको सही रूप से संबोधित कर सकें।',
        parentNameTooShort: 'कृपया अपने नाम में कम से कम 2 अक्षर लिखें।',
        parentNameTooLong: 'कृपया अपना नाम 80 अक्षरों से कम रखें।',
        emailRequired: 'कृपया ईमेल पता लिखें ताकि हम आपको उत्तर भेज सकें।',
        emailInvalid: 'यह ईमेल पता अधूरा लगता है। कृपया name@example.com जैसा प्रारूप लिखें।',
        phoneRequired: 'कृपया फ़ोन नंबर लिखें ताकि हम आपको कॉल या संदेश कर सकें।',
        phoneInvalid: 'कृपया 7 से 15 अंकों का सही फ़ोन नंबर लिखें।',
        messageTooLong: 'कृपया अपना संदेश 400 अक्षरों या उससे कम में रखें।',
        guardianRequired: 'कृपया भेजने से पहले पुष्टि करें कि आप माता-पिता या विधिक अभिभावक हैं।',
        consentContactRequired: 'कृपया इस पूछताछ के लिए संपर्क किए जाने वाले अलग बॉक्स पर टिक करें।',
        consentKeepRequired: 'कृपया फ़ॉलो-अप हेतु पूछताछ सहेजने वाले अलग बॉक्स पर टिक करें।',
        submitFailed: 'अभी यह पूछताछ पूरी नहीं हो सकी। आपकी जानकारी सुरक्षित रूप से यहीं है—कृपया दोबारा प्रयास करें।',
      },
      success: {
        heading: 'धन्यवाद — डेमो पूछताछ स्थानीय रूप से दर्ज हो गई',
        body: 'इस अभ्यास संस्करण में कोई भी जानकारी सर्वर पर नहीं भेजी गई, पृष्ठ के URL में नहीं रखी गई और ब्राउज़र कंसोल में नहीं लिखी गई।',
        referenceLabel: 'डेमो संदर्भ संख्या',
        modeLabel: 'एडाप्टर मोड',
        modeDummyValue: 'डमी मोड (कोई नेटवर्क अनुरोध नहीं भेजा गया)',
        modeEndpointValue: 'एंडपॉइंट मोड',
        whatWeRecorded: 'क्या जाँचा गया',
        recordedItems: [
          'माता-पिता या अभिभावक की पुष्टि चुनी गई',
          'प्रवेश के विषय में संपर्क की अलग सहमति चुनी गई',
          'फ़ॉलो-अप हेतु पूछताछ सहेजने की अलग सहमति चुनी गई',
          'पृष्ठ के URL या ब्राउज़र कंसोल में कोई व्यक्तिगत डेटा नहीं गया',
        ],
        draftNoticeNote: 'यह काल्पनिक तथ्यों पर आधारित एक अभ्यास ड्राफ़्ट है। यह कोई कानूनी सलाह नहीं है।',
      },
    },
    dataNoticeSection: {
      eyebrow: 'डेटा न्यूनीकरण',
      heading: 'हम क्या पूछते हैं — और क्या नहीं पूछते',
      intro:
        'प्रारंभिक प्रवेश पूछताछ सरल और हल्की होनी चाहिए। केवल एक सवाल पूछने के लिए परिवारों से संवेदनशील दस्तावेज़ नहीं माँगे जाने चाहिए।',
      askHeading: 'इस फ़ॉर्म के फ़ील्ड',
      askItems: [
        { field: 'बच्चे का पहला नाम', purpose: 'उत्तर को सही पूछताछ से जोड़ने के लिए', required: 'आवश्यक' },
        { field: 'कक्षा', purpose: 'प्रश्न को सही विभाग तक पहुँचाने के लिए', required: 'आवश्यक' },
        { field: 'शैक्षणिक वर्ष', purpose: 'उपयुक्त सत्र समय-सीमा देखने के लिए', required: 'आवश्यक' },
        { field: 'अभिभावक का नाम', purpose: 'उत्तर को विनम्रता से संबोधित करने के लिए', required: 'आवश्यक' },
        { field: 'ईमेल या फ़ोन (केवल एक)', purpose: 'उत्तर भेजने का एक माध्यम', required: 'आवश्यक' },
        { field: 'पसंदीदा समय', purpose: 'कार्यसमय और टाइम ज़ोन का ध्यान रखने के लिए', required: 'वैकल्पिक' },
        { field: 'संक्षिप्त संदेश', purpose: 'प्रवेश से जुड़ा छोटा प्रश्न लिखने के लिए', required: 'वैकल्पिक' },
      ],
      dontAskHeading: 'जानबूझकर नहीं पूछा गया',
      dontAskItems: [
        'कोई आधार, पासपोर्ट या अन्य पहचान संख्या नहीं',
        'कोई धर्म या जाति विवरण नहीं',
        'कोई बच्चे या परिवार की फ़ोटोग्राफ़ नहीं',
        'कोई घर का पता नहीं',
      ],
      handlingHeading: 'इस डेमो में सावधानीपूर्ण संचालन',
      handlingBody:
        'तीनों चरण भरते समय आपके उत्तर केवल अस्थायी पृष्ठ मेमोरी में रहते हैं। कुछ भी पृष्ठ URL में नहीं लिखा जाता, कोई व्यक्तिगत डेटा ब्राउज़र कंसोल में नहीं जाता, और डिफ़ॉल्ट सबमिट एडाप्टर बिना नेटवर्क कॉल के डमी मोड में चलता है।',
      toConfirmNote:
        'किसी वास्तविक स्कूल द्वारा ऐसे फ़ॉर्म के उपयोग से पहले, डेटा रखने की अवधि, शिकायत संपर्क और DPDP अधिनियम की धारा 9 के प्रावधानों की कानूनी समीक्षा आवश्यक होगी (पुष्टि होनी शेष)।',
    },
    aboutSection: {
      eyebrow: 'इस किट के बारे में',
      heading: 'ग्रीनफ़ील्ड इंटरनेशनल स्कूल, जयपुर',
      body: 'ग्रीनफ़ील्ड एक इंटर्नशिप फ्रंट-एंड अभ्यास (Ref. ASJi/HR/TASK/2026/026) के लिए बनाया गया काल्पनिक स्कूल है। इस प्रोजेक्ट में हर स्कूल विवरण, सत्र और उदाहरण नाम काल्पनिक है।',
      disclaimer:
        'यह किट समीक्षा के लिए एक ड्राफ़्ट इंटरफ़ेस प्रस्तुत करती है, यह कानूनी सलाह नहीं है।',
    },
    footer: {
      schoolName: 'ग्रीनफ़ील्ड इंटरनेशनल स्कूल, जयपुर',
      exerciseMeta: 'काल्पनिक डेमो · Ref. ASJi/HR/TASK/2026/026',
      analyticsChoiceButton: 'एनालिटिक्स विकल्प',
      links: {
        admissions: 'प्रवेश',
        notice: 'डेटा सूचना',
        about: 'परिचय',
      },
    },
    banner: {
      regionLabel: 'वेबसाइट एनालिटिक्स विकल्प',
      heading: 'इस वेबसाइट के लिए एनालिटिक्स विकल्प',
      summary: 'वैकल्पिक और डिफ़ॉल्ट रूप से बंद। आप स्वीकार करें या अस्वीकार, पूछताछ फ़ॉर्म एक जैसा काम करता है।',
      detailsToggleShow: 'विवरण',
      detailsToggleHide: 'विवरण छिपाएँ',
      detailsBody: [
        'यह बैनर हमारे Consent Banner Kit (संस्करण 2) से पुनः उपयोग किया गया है और फ़ॉर्म के बाल-डेटा सहमति चरण से पूरी तरह अलग है।',
        'इस डेमो में, यदि आप स्वीकार करते हैं तब भी कोई वास्तविक एनालिटिक्स स्क्रिप्ट लोड नहीं होती। आपका विकल्प केवल एक साधारण सेटिंग के रूप में स्थानीय रूप से सहेजा जाता है।',
        'आप फ़ुटर में दिए गए "एनालिटिक्स विकल्प" लिंक से कभी भी अपना विकल्प बदल सकते हैं या वापस ले सकते हैं।',
      ],
      currentChoicePrefix: 'वर्तमान स्थिति:',
      choiceUnset: 'अभी चुना नहीं गया (एनालिटिक्स बंद है)',
      choiceAccepted: 'स्वीकृत (केवल डेमो विकल्प)',
      choiceDeclined: 'अस्वीकृत (एनालिटिक्स बंद रहेगा)',
      acceptButton: 'एनालिटिक्स स्वीकार करें',
      declineButton: 'एनालिटिक्स अस्वीकार करें',
      closeButton: 'बंद करें',
      savedAnnouncement: 'आपका एनालिटिक्स विकल्प अपडेट हो गया है।',
    },
    classes: {
      nursery: 'नर्सरी (Nursery)',
      lkg: 'एलकेजी (LKG)',
      ukg: 'यूकेजी (UKG)',
      'class-1': 'कक्षा 1',
      'class-2': 'कक्षा 2',
      'class-3': 'कक्षा 3',
      'class-4': 'कक्षा 4',
      'class-5': 'कक्षा 5',
      'class-6': 'कक्षा 6',
      'class-7': 'कक्षा 7',
      'class-8': 'कक्षा 8',
      'class-9': 'कक्षा 9',
      'class-10': 'कक्षा 10',
      'class-11': 'कक्षा 11',
      'class-12': 'कक्षा 12',
    },
    years: {
      '2027-28': '2027–28',
      '2028-29': '2028–29',
    },
    times: {
      anytime: 'कोई भी उपयुक्त समय',
      morning: 'सुबह (9:00 AM – 12:00 PM IST)',
      afternoon: 'दोपहर (12:00 PM – 4:00 PM IST)',
      evening: 'शाम (4:00 PM – 6:30 PM IST)',
    },
  },
};

export function formatTemplate(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    values[key] !== undefined ? String(values[key]) : `{${key}}`,
  );
}
