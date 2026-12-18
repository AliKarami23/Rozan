import type {
  AlarmSoundId,
  FilterScope,
  Language,
  Priority,
  TaskCategory,
} from '../types';

export interface Translations {
  appName: string;
  tagline: string;
  nav: {
    home: string;
    calendar: string;
    stats: string;
    history: string;
    settings: string;
    newTask: string;
  };
  onboarding: {
    welcomeTitle: string;
    welcomeSubtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    nameRequired: string;
    emailLabel: string;
    emailPlaceholder: string;
    startModeLabel: string;
    startWithSamples: string;
    startWithSamplesDesc: string;
    startBlank: string;
    startBlankDesc: string;
    continueBtn: string;
  };
  home: {
    greetingPrefix: string;
    todayProgress: string;
    tasksDone: (done: number, total: number) => string;
    dayStreak: (days: number) => string;
    allDoneTitle: string;
    allDoneToast: string;
    noTasksTitle: string;
    noTasksSubtitle: string;
    addTaskCta: string;
    manageTasks: string;
    manageTasksSubtitle: string;
    filters: Record<FilterScope, string>;
    allDay: string;
    markDone: string;
    markUndone: string;
    editTask: string;
  };
  calendar: {
    title: string;
    today: string;
    tasksCount: (n: number) => string;
    tasksForDate: (dateHeading: string) => string;
    searchPlaceholder: string;
    noTasksForDay: string;
    addForThisDay: string;
  };
  stats: {
    title: string;
    weekly: string;
    monthly: string;
    annual: string;
    productivityScore: string;
    excellent: string;
    good: string;
    steady: string;
    vsPrevious: (delta: number, lang?: 'fa' | 'en') => string;
    streakTitle: string;
    consecutiveDays: (days: number) => string;
    bestStreak: (days: number) => string;
    chartTitleWeekly: string;
    chartTitleMonthly: string;
    chartTitleAnnual: string;
    categoryBreakdown: string;
    exportReport: string;
    completedLabel: string;
  };
  history: {
    title: string;
    subtitle: string;
    heatmapTitle: string;
    heatmapLess: string;
    heatmapMore: string;
    selectedDaySummary: (done: number, total: number) => string;
    emptyHistory: string;
    completionRate: string;
    activeDays: string;
    totalDone: string;
  };
  taskModal: {
    createTitle: string;
    editTitle: string;
    save: string;
    createButton: string;
    updateButton: string;
    deleteButton: string;
    deleteConfirm: string;
    titleLabel: string;
    titlePlaceholder: string;
    titleRequired: string;
    descLabel: string;
    descPlaceholder: string;
    categoryLabel: string;
    scheduleTypeLabel: string;
    singleDay: string;
    selectedDays: string;
    everyDay: string;
    futureWeekdaysHint: (daysList: string) => string;
    futureDailyHint: string;
    pastDateBlocked: string;
    selectWeekdaysError: string;
    dateLabel: string;
    pickDateButton: string;
    closeCalendar: string;
    allDayLabel: string;
    reminderLabel: string;
    timeLabel: string;
    repeatReminder: string;
    repeatOptions: Record<'none' | '5m' | '15m' | '30m', string>;
    priorityLabel: string;
    iconAndColor: string;
    close: string;
  };
  manageTasks: {
    title: string;
    subtitle: string;
    empty: string;
    everyDay: string;
    selectedDaysPrefix: string;
    singleDayPrefix: string;
    edit: string;
    delete: string;
    close: string;
  };
  alarm: {
    title: string;
    scheduledFor: string;
    markComplete: string;
    snooze5: string;
    snooze10: string;
    dismiss: string;
    testTaskTitle: string;
    testTaskDesc: string;
    snoozedToast: (mins: number) => string;
    permissionGranted: string;
    permissionBlocked: string;
    permissionDefault: string;
    enableBtn: string;
    alarmSoundLabel: string;
    previewSound: string;
    vibrationLabel: string;
    testAlarmBtn: string;
    iosInstallHint: string;
  };
  alarmSounds: Record<AlarmSoundId, string>;
  settings: {
    title: string;
    profileNameLabel: string;
    profileEmailLabel: string;
    premiumLabel: string;
    generalSection: string;
    language: string;
    calendarSystem: string;
    jalali: string;
    gregorian: string;
    theme: string;
    dark: string;
    light: string;
    notifications: string;
    manageAllTasks: string;
    dataSection: string;
    backupRestore: string;
    exportData: string;
    privacySecurity: string;
    aboutSection: string;
    haptics: string;
    aboutApp: string;
    switchUser: string;
    resetDemo: string;
    resetSuccess: string;
    version: string;
    exportCsv: string;
    exportPdf: string;
    downloadBackup: string;
    restoreBackup: string;
    backupDownloaded: string;
    backupRestored: string;
    backupInvalid: string;
    csvExported: string;
    notifEnabled: string;
    notifMorning: string;
    notifEvening: string;
    notifSound: string;
    notifTest: string;
    notifTestSent: string;
    privacyNote: string;
    editNameSave: string;
    close: string;
  };
  categories: Record<TaskCategory, string>;
  priorities: Record<Priority, string>;
  common: {
    cancel: string;
    close: string;
    delete: string;
    done: string;
    back: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  fa: {
    appName: 'روزان',
    tagline: 'کارهای آگاهانه',
    nav: {
      home: 'خانه',
      calendar: 'تقویم',
      stats: 'آمار',
      history: 'تاریخچه',
      settings: 'تنظیمات',
      newTask: 'کار جدید',
    },
    onboarding: {
      welcomeTitle: 'به روزان خوش آمدید',
      welcomeSubtitle: 'برای شخصی‌سازی کامل برنامه، نام و ایمیل خود را وارد کنید.',
      nameLabel: 'نام و نام خانوادگی',
      namePlaceholder: 'مثلاً علی کرمی',
      nameRequired: 'لطفاً نام خود را وارد کنید.',
      emailLabel: 'ایمیل (اختیاری)',
      emailPlaceholder: 'you@email.com',
      startModeLabel: 'چطور شروع کنیم؟',
      startWithSamples: 'شروع با کارهای پیشنهادی',
      startWithSamplesDesc: 'چند عادت و برنامه آماده که می‌توانید ویرایش کنید',
      startBlank: 'شروع با فضای کاملاً خالی',
      startBlankDesc: 'همه کارها را از صفر و به سلیقه خودتان بسازید',
      continueBtn: 'ورود به روزان',
    },
    home: {
      greetingPrefix: 'سلام',
      todayProgress: 'پیشرفت امروز',
      tasksDone: (done, total) => `${done} از ${total} کار انجام شده`,
      dayStreak: (days) => `شعله ${days} روزه`,
      allDoneTitle: 'تمام کارهای امروز انجام شد!',
      allDoneToast: 'آفرین! روز فوق‌العاده‌ای بود',
      noTasksTitle: 'کاری برای امروز ثبت نشده',
      noTasksSubtitle: 'یک عادت آرام یا کار جدید اضافه کنید تا روزتان با نظم شروع شود.',
      addTaskCta: 'افزودن کار جدید',
      manageTasks: 'مدیریت و ویرایش کارها',
      manageTasksSubtitle: 'مشاهده، ویرایش یا حذف همه کارهای تعریف‌شده',
      filters: {
        all: 'همه',
        worship: 'عبادی',
        morning: 'صبح',
        personal: 'شخصی',
        work: 'کار',
      },
      allDay: 'تمام روز',
      markDone: 'تکمیل کار',
      markUndone: 'بازگردانی کار',
      editTask: 'ویرایش',
    },
    calendar: {
      title: 'تقویم کارهای من',
      today: 'امروز',
      tasksCount: (n) => `${n} کار`,
      tasksForDate: (dateHeading) => `کارهای ${dateHeading}`,
      searchPlaceholder: 'جستجو در کارها...',
      noTasksForDay: 'برای این روز کاری برنامه‌ریزی نشده است.',
      addForThisDay: 'برنامه‌ریزی برای این روز',
    },
    stats: {
      title: 'آمار و عملکرد',
      weekly: 'هفتگی',
      monthly: 'ماهانه',
      annual: 'سالانه',
      productivityScore: 'امتیاز بهره‌وری',
      excellent: 'عالی',
      good: 'خوب',
      steady: 'پایدار',
      vsPrevious: (delta, lang = 'fa') => {
        const abs = Math.abs(delta);
        const num = lang === 'fa' ? String(abs).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]) : String(abs);
        return delta >= 0
          ? `${num}% بیشتر از دوره قبل`
          : `${num}% کمتر از دوره قبل`;
      },
      streakTitle: 'تداوم فعالیت',
      consecutiveDays: (days) => `${days} روز متوالی`,
      bestStreak: (days) => `بهترین رکورد: ${days} روز`,
      chartTitleWeekly: 'نمودار بهره‌وری هفته',
      chartTitleMonthly: 'روند ۴ هفته گذشته',
      chartTitleAnnual: 'عملکرد ۶ ماه اخیر',
      categoryBreakdown: 'عملکرد به تفکیک دسته‌بندی',
      exportReport: 'خروجی گزارش',
      completedLabel: 'تکمیل شده',
    },
    history: {
      title: 'تاریخچه و نقشه فعالیت',
      subtitle: 'مرور عادت‌ها و چک‌لیست روزهای گذشته',
      heatmapTitle: 'نقشه گرمایی ۱۲ هفته اخیر',
      heatmapLess: 'کمتر',
      heatmapMore: 'بیشتر',
      selectedDaySummary: (done, total) => `${done} از ${total} کار تکمیل شد`,
      emptyHistory: 'در این روز کاری ثبت نشده است.',
      completionRate: 'میانگین تکمیل',
      activeDays: 'روزهای فعال',
      totalDone: 'مجموع انجام‌شده',
    },
    taskModal: {
      createTitle: 'ایجاد کار جدید',
      editTitle: 'ویرایش کار',
      save: 'ذخیره',
      createButton: 'ایجاد کار جدید',
      updateButton: 'ذخیره تغییرات',
      deleteButton: 'حذف کار',
      deleteConfirm: 'آیا از حذف این کار مطمئن هستید؟',
      titleLabel: 'عنوان کار',
      titlePlaceholder: 'مثلاً نماز صبح یا مطالعه کتاب',
      titleRequired: 'لطفاً عنوان کار را وارد کنید.',
      descLabel: 'توضیحات (اختیاری)',
      descPlaceholder: 'توضیحات تکمیلی این کار...',
      categoryLabel: 'دسته‌بندی',
      scheduleTypeLabel: 'نوع زمان‌بندی',
      singleDay: 'یک روز خاص',
      selectedDays: 'روزهای انتخابی',
      everyDay: 'هر روز',
      futureWeekdaysHint: (daysList) =>
        `در تمام ${daysList}های آینده تکرار می‌شود.`,
      futureDailyHint: 'از امروز به بعد، هر روز تکرار می‌شود.',
      pastDateBlocked: 'فقط امروز و روزهای آینده قابل انتخاب هستند.',
      selectWeekdaysError: 'حداقل یک روز از هفته را انتخاب کنید.',
      dateLabel: 'انتخاب روز از تقویم',
      pickDateButton: 'انتخاب از تقویم',
      closeCalendar: 'بستن تقویم',
      allDayLabel: 'تمام روز (بدون ساعت مشخص)',
      reminderLabel: 'تنظیم آلارم و یادآور',
      timeLabel: 'ساعت',
      repeatReminder: 'تکرار یادآور',
      repeatOptions: {
        none: 'بدون تکرار',
        '5m': '۵ دقیقه بعد',
        '15m': '۱۵ دقیقه بعد',
        '30m': '۳۰ دقیقه بعد',
      },
      priorityLabel: 'اولویت',
      iconAndColor: 'رنگ و آیکون',
      close: 'بستن',
    },
    manageTasks: {
      title: 'مدیریت و ویرایش کارها',
      subtitle: 'تمام کارهای روزانه، انتخابی و آینده خود را اینجا ویرایش یا حذف کنید.',
      empty: 'هنوز هیچ کاری تعریف نشده است.',
      everyDay: 'هر روز آینده',
      selectedDaysPrefix: 'تمام روزهای آینده:',
      singleDayPrefix: 'تاریخ:',
      edit: 'ویرایش',
      delete: 'حذف',
      close: 'بستن',
    },
    alarm: {
      title: 'یادآور زمان کار',
      scheduledFor: 'زمان برنامه‌ریزی‌شده',
      markComplete: 'انجام شد',
      snooze5: '۵ دقیقه تعویق',
      snooze10: '۱۰ دقیقه تعویق',
      dismiss: 'بستن آلارم',
      testTaskTitle: 'نماز و ذکر صبحگاهی',
      testTaskDesc: 'این یک پیش‌نمایش زنده از آلارم روزان با صدای انتخابی شماست.',
      snoozedToast: (mins) => `یادآور به مدت ${mins} دقیقه به تعویق افتاد.`,
      permissionGranted: 'مجوز اعلان فعال است',
      permissionBlocked: 'اعلان در مرورگر مسدود شده است',
      permissionDefault: 'برای دریافت اعلان در گوشی فعال کنید',
      enableBtn: 'فعال‌سازی اعلان گوشی',
      alarmSoundLabel: 'صدای زنگ آلارم',
      previewSound: 'پخش تست',
      vibrationLabel: 'لرزش گوشی (اندروید)',
      testAlarmBtn: 'نمایش و تست باکس آلارم',
      iosInstallHint:
        'روی آیفون (iOS 16.4+) برای دریافت اعلان پس‌زمینه، در Safari روی Share بزنید و گزینه Add to Home Screen را انتخاب کنید.',
    },
    alarmSounds: {
      dawn: 'سپیده دم (نرم و آرام)',
      chime: 'زنگ کریستالی',
      ney: 'آوای آرامش (نی‌مانند)',
      pulse: 'ملودی هوشمند',
      classic: 'آلارم کلاسیک نرم',
    },
    settings: {
      title: 'تنظیمات',
      profileNameLabel: 'نام نمایشی',
      profileEmailLabel: 'ایمیل',
      premiumLabel: 'کاربر شخصی روزان',
      generalSection: 'عمومی',
      language: 'زبان برنامه / Language',
      calendarSystem: 'نوع تقویم',
      jalali: 'شمسی (جلالی)',
      gregorian: 'میلادی (Gregorian)',
      theme: 'تم برنامه',
      dark: 'تاریک (Dark)',
      light: 'روشن (Light)',
      notifications: 'اعلان‌ها، زنگ و آلارم',
      manageAllTasks: 'مدیریت و ویرایش همه کارها',
      dataSection: 'مدیریت داده‌ها',
      backupRestore: 'پشتیبان‌گیری و بازیابی',
      exportData: 'خروجی گرفتن (PDF / CSV)',
      privacySecurity: 'حریم خصوصی و امنیت',
      aboutSection: 'درباره برنامه',
      haptics: 'بازخورد لمسی (Haptic)',
      aboutApp: 'درباره روزان',
      switchUser: 'تغییر کاربر / ویرایش اطلاعات ورود',
      resetDemo: 'بازنشانی داده‌های نمونه',
      resetSuccess: 'داده‌های نمونه با موفقیت بازیابی شدند.',
      version: '1.5.0',
      exportCsv: 'دانلود فایل CSV (اکسل)',
      exportPdf: 'چاپ / ذخیره گزارش PDF',
      downloadBackup: 'دانلود فایل پشتیبان (JSON)',
      restoreBackup: 'بازیابی از فایل پشتیبان',
      backupDownloaded: 'فایل پشتیبان دانلود شد.',
      backupRestored: 'داده‌ها با موفقیت بازیابی شدند.',
      backupInvalid: 'فایل انتخاب‌شده معتبر نیست.',
      csvExported: 'گزارش CSV دانلود شد.',
      notifEnabled: 'فعال‌سازی یادآورها و آلارم',
      notifMorning: 'خلاصه صبحگاهی',
      notifEvening: 'مرور شبانه',
      notifSound: 'پخش صدای زنگ آلارم',
      notifTest: 'تست آلارم و اعلان',
      notifTestSent: 'اعلان آزمایشی ارسال شد.',
      privacyNote:
        'تمام وظایف، تاریخچه، نام و تنظیمات شما به‌صورت محلی روی دستگاه شما ذخیره می‌شوند.',
      editNameSave: 'ذخیره',
      close: 'بستن',
    },
    categories: {
      wellness: 'تندرستی',
      worship: 'عبادی',
      health: 'سلامتی',
      work: 'کار',
      habit: 'عادت',
      growth: 'رشد',
      personal: 'شخصی',
    },
    priorities: {
      high: 'بالا',
      medium: 'متوسط',
      low: 'پایین',
    },
    common: {
      cancel: 'انصراف',
      close: 'بستن',
      delete: 'حذف',
      done: 'تایید',
      back: 'بازگشت',
    },
  },
  en: {
    appName: 'Rozan',
    tagline: 'Mindful Daily Rhythm',
    nav: {
      home: 'Home',
      calendar: 'Calendar',
      stats: 'Stats',
      history: 'History',
      settings: 'Settings',
      newTask: 'New Task',
    },
    onboarding: {
      welcomeTitle: 'Welcome to Rozan',
      welcomeSubtitle: 'Enter your name and email to personalize your workspace.',
      nameLabel: 'Your Name',
      namePlaceholder: 'e.g., Ali Karami',
      nameRequired: 'Please enter your name.',
      emailLabel: 'Email (optional)',
      emailPlaceholder: 'you@email.com',
      startModeLabel: 'How would you like to start?',
      startWithSamples: 'Start with sample routines',
      startWithSamplesDesc: 'A few starter tasks you can customize or delete',
      startBlank: 'Start with a clean slate',
      startBlankDesc: 'Create every task from scratch for your schedule',
      continueBtn: 'Enter Rozan',
    },
    home: {
      greetingPrefix: 'Hello',
      todayProgress: "Today's Progress",
      tasksDone: (done, total) => `${done} of ${total} tasks done`,
      dayStreak: (days) => `${days}-day streak`,
      allDoneTitle: 'All tasks completed today!',
      allDoneToast: 'Well done! What a great day',
      noTasksTitle: 'No tasks scheduled today',
      noTasksSubtitle: 'Add a habit or task to organize your day calmly.',
      addTaskCta: 'Create Task',
      manageTasks: 'Edit & Manage Tasks',
      manageTasksSubtitle: 'Browse, edit, or delete all defined tasks',
      filters: {
        all: 'All',
        worship: 'Worship',
        morning: 'Morning',
        personal: 'Personal',
        work: 'Work',
      },
      allDay: 'All day',
      markDone: 'Mark complete',
      markUndone: 'Mark incomplete',
      editTask: 'Edit',
    },
    calendar: {
      title: 'My Task Calendar',
      today: 'Today',
      tasksCount: (n) => `${n} ${n === 1 ? 'task' : 'tasks'}`,
      tasksForDate: (dateHeading) => `Tasks for ${dateHeading}`,
      searchPlaceholder: 'Search tasks...',
      noTasksForDay: 'Nothing scheduled for this day.',
      addForThisDay: 'Schedule a task for this day',
    },
    stats: {
      title: 'Stats & Analytics',
      weekly: 'Weekly',
      monthly: 'Monthly',
      annual: 'Annual',
      productivityScore: 'Productivity Score',
      excellent: 'Excellent',
      good: 'Good',
      steady: 'Steady',
      vsPrevious: (delta) =>
        delta >= 0
          ? `+${delta}% vs previous period`
          : `${delta}% vs previous period`,
      streakTitle: 'Consistency Streak',
      consecutiveDays: (days) => `${days} days in a row`,
      bestStreak: (days) => `Best streak: ${days} days`,
      chartTitleWeekly: 'Weekly Productivity',
      chartTitleMonthly: 'Last 4 Weeks Trend',
      chartTitleAnnual: 'Last 6 Months Overview',
      categoryBreakdown: 'Performance by Category',
      exportReport: 'Export Report',
      completedLabel: 'completed',
    },
    history: {
      title: 'History & Heatmap',
      subtitle: 'Review past habits and completed checklists',
      heatmapTitle: '12-Week Activity Heatmap',
      heatmapLess: 'Less',
      heatmapMore: 'More',
      selectedDaySummary: (done, total) => `${done} of ${total} tasks completed`,
      emptyHistory: 'No tasks recorded for this day.',
      completionRate: 'Completion Rate',
      activeDays: 'Active Days',
      totalDone: 'Total Completed',
    },
    taskModal: {
      createTitle: 'Create New Task',
      editTitle: 'Edit Task',
      save: 'Save',
      createButton: 'Create Task',
      updateButton: 'Save Changes',
      deleteButton: 'Delete Task',
      deleteConfirm: 'Are you sure you want to delete this task?',
      titleLabel: 'Task Title',
      titlePlaceholder: 'e.g., Morning Prayer or Read Book',
      titleRequired: 'Please enter a task title.',
      descLabel: 'Notes (optional)',
      descPlaceholder: 'Optional notes for this task...',
      categoryLabel: 'Category',
      scheduleTypeLabel: 'Schedule Type',
      singleDay: 'Single Day',
      selectedDays: 'Selected Days',
      everyDay: 'Every Day',
      futureWeekdaysHint: (daysList) =>
        `Repeats on every upcoming ${daysList}.`,
      futureDailyHint: 'Repeats every day from today onward.',
      pastDateBlocked: 'Only today and future dates can be selected.',
      selectWeekdaysError: 'Choose at least one weekday.',
      dateLabel: 'Choose Date from Calendar',
      pickDateButton: 'Open Calendar',
      closeCalendar: 'Hide Calendar',
      allDayLabel: 'All-day task (no specific time)',
      reminderLabel: 'Set Alarm & Reminder',
      timeLabel: 'Time',
      repeatReminder: 'Snooze / Repeat',
      repeatOptions: {
        none: 'No repeat',
        '5m': 'After 5 min',
        '15m': 'After 15 min',
        '30m': 'After 30 min',
      },
      priorityLabel: 'Priority',
      iconAndColor: 'Icon & Color',
      close: 'Close',
    },
    manageTasks: {
      title: 'Edit & Manage Tasks',
      subtitle: 'View, edit, or delete all your daily, recurring, and future tasks.',
      empty: 'No tasks created yet.',
      everyDay: 'Every upcoming day',
      selectedDaysPrefix: 'Every upcoming:',
      singleDayPrefix: 'Date:',
      edit: 'Edit',
      delete: 'Delete',
      close: 'Close',
    },
    alarm: {
      title: 'Task Alarm Reminder',
      scheduledFor: 'Scheduled time',
      markComplete: 'Mark Done',
      snooze5: 'Snooze 5 min',
      snooze10: 'Snooze 10 min',
      dismiss: 'Dismiss Alarm',
      testTaskTitle: 'Morning Prayer & Reflection',
      testTaskDesc: 'Live preview of the Rozan alarm box with your selected ringtone.',
      snoozedToast: (mins) => `Alarm snoozed for ${mins} minutes.`,
      permissionGranted: 'Device notifications enabled',
      permissionBlocked: 'Notifications blocked in browser settings',
      permissionDefault: 'Enable mobile notifications for alerts',
      enableBtn: 'Enable Notifications',
      alarmSoundLabel: 'Alarm Ringtone',
      previewSound: 'Preview',
      vibrationLabel: 'Phone Vibration (Android)',
      testAlarmBtn: 'Test Alarm Box & Sound',
      iosInstallHint:
        'On iPhone (iOS 16.4+), tap Share in Safari and choose "Add to Home Screen" for full PWA notification support.',
    },
    alarmSounds: {
      dawn: 'Morning Dawn (Soft Bell)',
      chime: 'Crystal Chime',
      ney: 'Calm Flute',
      pulse: 'Gentle Melody',
      classic: 'Classic Soft Bell',
    },
    settings: {
      title: 'Settings',
      profileNameLabel: 'Display Name',
      profileEmailLabel: 'Email',
      premiumLabel: 'Personal Rozan Profile',
      generalSection: 'General',
      language: 'Language / زبان برنامه',
      calendarSystem: 'Calendar System',
      jalali: 'Persian (Jalali)',
      gregorian: 'Gregorian',
      theme: 'Appearance',
      dark: 'Dark Mode',
      light: 'Light Mode',
      notifications: 'Notifications & Alarm Ringtones',
      manageAllTasks: 'Edit & Manage All Tasks',
      dataSection: 'Data Management',
      backupRestore: 'Backup & Restore',
      exportData: 'Export Reports (PDF / CSV)',
      privacySecurity: 'Privacy & Local Storage',
      aboutSection: 'About',
      haptics: 'Haptic Feedback',
      aboutApp: 'About Rozan',
      switchUser: 'Switch User / Re-enter Profile',
      resetDemo: 'Reset Sample Data',
      resetSuccess: 'Sample tasks and history have been restored.',
      version: '1.5.0',
      exportCsv: 'Download CSV Spreadsheet',
      exportPdf: 'Print / Save PDF Report',
      downloadBackup: 'Download Backup (JSON)',
      restoreBackup: 'Restore from Backup File',
      backupDownloaded: 'Backup JSON file downloaded.',
      backupRestored: 'Data restored successfully.',
      backupInvalid: 'Selected file is not a valid Rozan backup.',
      csvExported: 'CSV report downloaded.',
      notifEnabled: 'Enable Reminders & Alarms',
      notifMorning: 'Morning Digest',
      notifEvening: 'Evening Recap',
      notifSound: 'Play Alarm Ringtone',
      notifTest: 'Test Alarm & Notification',
      notifTestSent: 'Test alert sent.',
      privacyNote:
        'All your tasks, history, profile, and alarm preferences stay stored locally on your device.',
      editNameSave: 'Save',
      close: 'Close',
    },
    categories: {
      wellness: 'Wellness',
      worship: 'Worship',
      health: 'Health',
      work: 'Work',
      habit: 'Habit',
      growth: 'Growth',
      personal: 'Personal',
    },
    priorities: {
      high: 'High',
      medium: 'Medium',
      low: 'Low',
    },
    common: {
      cancel: 'Cancel',
      close: 'Close',
      delete: 'Delete',
      done: 'Done',
      back: 'Back',
    },
  },
};
