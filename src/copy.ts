// All user-facing text lives here.
export const copy = {
  appName: 'Amigo invisible de Reyes',
  loading: 'Cargando…',
  retry: 'Reintentar',
  networkError: 'No se ha podido conectar. Comprueba tu conexión e inténtalo otra vez.',
  notConfigured: 'La aplicación no está configurada todavía.',

  setup: {
    heading: 'Amigo invisible de Reyes',
    intro: 'Prepara el sorteo. Cada persona recibirá su propio enlace secreto.',
    code: 'Código de organizador',
    title: 'Nombre del sorteo',
    titlePlaceholder: 'Reyes 2027',
    names: 'Participantes',
    namePlaceholder: (n: number) => `Nombre ${n}`,
    add: '+ Añadir persona',
    remove: (name: string) => `Quitar ${name}`,
    submit: 'Crear sorteo',
    submitting: 'Creando…',
    errors: {
      wrong_code: 'El código de organizador no es correcto.',
      code_not_set: 'Todavía no se ha configurado el código de organizador.',
      invalid_title: 'Escribe un nombre para el sorteo (máximo 80 letras).',
      too_few_names: 'Hacen falta al menos 3 participantes.',
      too_many_names: 'No puede haber más de 50 participantes.',
      invalid_name: 'Los nombres no pueden superar las 40 letras.',
      duplicate_names: 'Hay nombres repetidos. Distínguelos, por ejemplo «Ana madre» y «Ana hija».',
    } as Record<string, string>,
  },

  admin: {
    kicker: 'Página del organizador',
    warning:
      'Guarda esta página en favoritos: es la única forma de volver. Y no abras los enlaces de otras personas, o verás a quién les ha tocado.',
    progress: (opened: number, total: number) => `${opened} de ${total} han sacado su papelito`,
    copyLink: 'Copiar enlace',
    copied: '¡Copiado!',
    copyManually: 'Copia este enlace:',
    whatsapp: 'Enviar por WhatsApp',
    shareMessage: (name: string, link: string) =>
      `Hola ${name}, este es tu enlace para el amigo invisible. No lo compartas y guárdalo si quieres recordar quién te ha tocado una vez "saques el papelito".
${link}`,
    opened: (date: string) => `Abierto el ${date}`,
    notOpened: 'Sin abrir',
    refresh: 'Actualizar',
    delete: 'Borrar sorteo',
    deleteConfirm:
      '¿Seguro que quieres borrar el sorteo? Todos los enlaces dejarán de funcionar y no se puede deshacer.',
    deleted: 'Sorteo borrado.',
    newGame: 'Crear un sorteo nuevo',
    invalid: 'Este sorteo no existe o se ha borrado.',
  },

  player: {
    hello: (name: string) => `Hola, ${name}`,
    draw: 'Sacar mi papelito',
    drawing: 'Sacando…',
    yourPerson: 'Te ha tocado regalar a',
    secret: '¡Guarda el secreto!',
    drawnOn: (date: string) => `Sacado el ${date}`,
    replay: 'Ver la animación otra vez',
    invalidHeading: '¡Vaya!',
    invalid: 'Este enlace no funciona. Puede que esté incompleto o que el sorteo se haya borrado. Pide uno nuevo a quien lo organiza.',
  },
};
