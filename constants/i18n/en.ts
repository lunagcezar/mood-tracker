export const en = {
  screens: {
    moodTracker: 'Mood Tracker',
    createEntry: 'Create a new entry',
    editEntry: 'Edit entry',
    calendar: 'Calendar',
    settings: 'Settings',
  },

  mood: {
    extremelySad: 'Extremely Sad',
    verySad: 'Very Sad',
    sad: 'Sad',
    somewhatSad: 'Somewhat Sad',
    average: 'Average',
    somewhatHappy: 'Somewhat Happy',
    happy: 'Happy',
    veryHappy: 'Very Happy',
    extremelyHappy: 'Extremely Happy',
    perfect: 'Perfect',
  },

  editor: {
    howAreYouFeeling: 'How are you feeling?',
    chooseDate: 'Choose a date',
    typeDetails: 'Type details about your day',
    saveEntry: 'Save entry',
    saving: 'Saving…',
    loadingEntry: 'Loading entry…',
    entryNotFound: 'Entry not found',
    entryNotFoundDescription:
      'This entry no longer exists. It may have been deleted on another screen.',
    missingEntryId: 'Missing entry identifier',
    missingEntryIdDescription: 'Open the calendar and choose an existing entry to edit.',
    loadError: 'The entry could not be loaded.',
  },

  calendar: {
    noEntry: 'No entry for this day',
    addEntryDescription: 'Record how this day felt.',
    addEntry: 'Add entry',
  },

  details: {
    moodDetails: 'Mood details',
    rating: 'Rating:',
    details: 'Details:',
    deleteEntry: 'Delete entry',
    deleteConfirmTitle: 'Delete this entry?',
    deleteConfirmMessage: 'This action cannot be undone.',
  },

  settings: {
    colorScheme: 'Color scheme',
    language: 'Language',
    weekStartsOn: 'Week starts on',
    chooseColorScheme: 'Choose your preferred color scheme',
    chooseLanguage: 'Choose your preferred language',
    chooseWeekStartsOn: 'Choose the first day of the week for averages',
    light: 'Light',
    dark: 'Dark',
    monday: 'Monday',
    sunday: 'Sunday',
    useSystemSettings: 'Use system settings',
    english: 'English',
    portugueseBrazil: 'Portuguese (Brazil)',
    dataAndPrivacy: 'Data and privacy',
    exportData: 'Export data',
    exportDescription: 'Save a JSON copy of all your entries',
    importData: 'Import data',
    importDescription: 'Restore a Mood Tracker JSON export (existing days are kept)',
    importing: 'Importing…',
    imported: 'Imported',
    skippedExisting: 'existing kept',
    skippedInvalid: 'invalid skipped',
    privacyNotice:
      'Your entries are stored only on this device. They are not sent to any server. Export a copy before uninstalling the app.',
    loading: 'Loading settings…',
  },

  actions: {
    cancel: 'Cancel',
    save: 'Save',
    retry: 'Try again',
    delete: 'Delete',
    deleting: 'Deleting…',
    export: 'Export',
    close: 'Close',
    back: 'Back',
  },

  weekdays: {
    sun: 'Sun',
    mon: 'Mon',
    tue: 'Tue',
    wed: 'Wed',
    thu: 'Thu',
    fri: 'Fri',
    sat: 'Sat',
  },

  statistics: {
    yearAverage: 'Year Average',
    monthAverage: 'Month Average',
    weekAverage: 'Week Average',
    loading: 'Loading statistics…',
    loadError: 'Your statistics could not be loaded.',
  },

  accessibility: {
    previousMonth: 'Previous month',
    nextMonth: 'Next month',
    saveEntry: 'Save mood entry',
    moodRating: 'Mood rating',
    entryDetails: 'Entry details',
    chooseDate: 'Choose entry date',
    editEntry: 'Edit mood entry',
    deleteEntry: 'Delete mood entry',
    calendarDay: 'Calendar day',
    openCalendar: 'Open calendar',
    openSettings: 'Open settings',
  },

  errors: {
    invalidDate: 'This date is not valid.',
    futureDate: 'You cannot create an entry for a future date.',
    duplicateDate:
      'An entry for this date already exists. Choose another date or edit the existing entry.',
    invalidRating: 'Choose a mood rating between 1 and 10.',
    saveFailed: 'The entry could not be saved. Your text is still here; try again.',
    updateFailed: 'The entry could not be updated. Your text is still here; try again.',
    deleteFailed: 'The entry could not be deleted. Try again.',
    exportFailed: 'The data could not be exported. Try again.',
    importFailed: 'The data could not be imported. Try again.',
    importInvalid: 'This file is not a valid Mood Tracker export.',
    loadFailed: 'Your entries could not be loaded.',
    settingsLoadFailed: 'Settings could not be loaded. Defaults are being used.',
    settingsSaveFailed: 'The preference could not be saved. Try again.',
    unknown: 'Something went wrong. Try again.',
  },

  notFound: {
    title: 'Page not found',
    description: "This screen doesn't exist.",
    goHome: 'Go to home screen',
  },
} as const;

type WidenStrings<T> = {
  [K in keyof T]: T[K] extends string ? string : WidenStrings<T[K]>;
};

/** Shape contract for other locales; values stay `string`, keys are enforced. */
export type TranslationDictionary = WidenStrings<typeof en>;
