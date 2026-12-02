import type { TranslationDictionary } from './en';

export const ptBR = {
  screens: {
    moodTracker: 'Medidor de Humor',
    createEntry: 'Criar nova entrada',
    editEntry: 'Editar entrada',
    calendar: 'Calendário',
    settings: 'Configurações',
  },

  mood: {
    extremelySad: 'Extremamente Triste',
    verySad: 'Muito Triste',
    sad: 'Triste',
    somewhatSad: 'Um Pouco Triste',
    average: 'Normal',
    somewhatHappy: 'Um Pouco Feliz',
    happy: 'Feliz',
    veryHappy: 'Muito Feliz',
    extremelyHappy: 'Extremamente Feliz',
    perfect: 'Perfeito',
  },

  editor: {
    howAreYouFeeling: 'Como você está se sentindo?',
    chooseDate: 'Escolha uma data',
    typeDetails: 'Digite detalhes sobre seu dia',
    saveEntry: 'Salvar entrada',
    saving: 'Salvando…',
    loadingEntry: 'Carregando entrada…',
    entryNotFound: 'Entrada não encontrada',
    entryNotFoundDescription:
      'Esta entrada não existe mais. Ela pode ter sido excluída em outra tela.',
    missingEntryId: 'Identificador da entrada ausente',
    missingEntryIdDescription: 'Abra o calendário e escolha uma entrada existente para editar.',
    loadError: 'Não foi possível carregar a entrada.',
  },

  calendar: {
    noEntry: 'Nenhuma entrada para este dia',
    addEntryDescription: 'Registre como este dia foi.',
    addEntry: 'Adicionar entrada',
  },

  details: {
    moodDetails: 'Detalhes do humor',
    rating: 'Avaliação:',
    details: 'Detalhes:',
    deleteEntry: 'Excluir entrada',
    deleteConfirmTitle: 'Excluir esta entrada?',
    deleteConfirmMessage: 'Esta ação não pode ser desfeita.',
  },

  settings: {
    colorScheme: 'Esquema de cores',
    language: 'Idioma',
    weekStartsOn: 'Semana começa em',
    chooseColorScheme: 'Escolha seu esquema de cores preferido',
    chooseLanguage: 'Escolha seu idioma preferido',
    chooseWeekStartsOn: 'Escolha o primeiro dia da semana para as médias',
    light: 'Claro',
    dark: 'Escuro',
    monday: 'Segunda-feira',
    sunday: 'Domingo',
    useSystemSettings: 'Usar configurações do sistema',
    english: 'Inglês',
    portugueseBrazil: 'Português (Brasil)',
    dataAndPrivacy: 'Dados e privacidade',
    exportData: 'Exportar dados',
    exportDescription: 'Salvar uma cópia JSON de todas as suas entradas',
    importData: 'Importar dados',
    importDescription:
      'Restaurar uma exportação JSON do Mood Tracker (dias existentes são mantidos)',
    importing: 'Importando…',
    imported: 'Importadas',
    skippedExisting: 'existentes mantidas',
    skippedInvalid: 'inválidas ignoradas',
    privacyNotice:
      'Suas entradas ficam armazenadas apenas neste dispositivo. Elas não são enviadas para nenhum servidor. Exporte uma cópia antes de desinstalar o aplicativo.',
    loading: 'Carregando configurações…',
  },

  actions: {
    cancel: 'Cancelar',
    save: 'Salvar',
    retry: 'Tentar novamente',
    delete: 'Excluir',
    deleting: 'Excluindo…',
    export: 'Exportar',
    close: 'Fechar',
    back: 'Voltar',
  },

  weekdays: {
    sun: 'Dom',
    mon: 'Seg',
    tue: 'Ter',
    wed: 'Qua',
    thu: 'Qui',
    fri: 'Sex',
    sat: 'Sáb',
  },

  statistics: {
    yearAverage: 'Média do Ano',
    monthAverage: 'Média do Mês',
    weekAverage: 'Média da Semana',
    loading: 'Carregando estatísticas…',
    loadError: 'Não foi possível carregar suas estatísticas.',
  },

  accessibility: {
    previousMonth: 'Mês anterior',
    nextMonth: 'Próximo mês',
    saveEntry: 'Salvar entrada de humor',
    moodRating: 'Avaliação de humor',
    entryDetails: 'Detalhes da entrada',
    chooseDate: 'Escolher data da entrada',
    editEntry: 'Editar entrada de humor',
    deleteEntry: 'Excluir entrada de humor',
    calendarDay: 'Dia do calendário',
    openCalendar: 'Abrir calendário',
    openSettings: 'Abrir configurações',
  },

  errors: {
    invalidDate: 'Esta data não é válida.',
    futureDate: 'Você não pode criar uma entrada para uma data futura.',
    duplicateDate:
      'Já existe uma entrada para esta data. Escolha outra data ou edite a entrada existente.',
    invalidRating: 'Escolha uma avaliação de humor entre 1 e 10.',
    saveFailed: 'Não foi possível salvar a entrada. Seu texto continua aqui; tente novamente.',
    updateFailed: 'Não foi possível atualizar a entrada. Seu texto continua aqui; tente novamente.',
    deleteFailed: 'Não foi possível excluir a entrada. Tente novamente.',
    exportFailed: 'Não foi possível exportar os dados. Tente novamente.',
    importFailed: 'Não foi possível importar os dados. Tente novamente.',
    importInvalid: 'Este arquivo não é uma exportação válida do Mood Tracker.',
    loadFailed: 'Não foi possível carregar suas entradas.',
    settingsLoadFailed:
      'Não foi possível carregar as configurações. Os padrões estão sendo usados.',
    settingsSaveFailed: 'Não foi possível salvar a preferência. Tente novamente.',
    unknown: 'Algo deu errado. Tente novamente.',
  },

  notFound: {
    title: 'Página não encontrada',
    description: 'Esta tela não existe.',
    goHome: 'Ir para a tela inicial',
  },
} as const satisfies TranslationDictionary;
