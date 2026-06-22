import type { Locale } from "./config";

type TournamentStatusKey =
  | "DRAFT"
  | "OPEN_REGISTRATION"
  | "CLOSED_REGISTRATION"
  | "IN_PLAY"
  | "FINISHED"
  | "CANCELED";

type CategoryFormatKey =
  | "SINGLE_ELIMINATION"
  | "GROUP_STAGE"
  | "GROUPS_THEN_ELIMINATION";

type CourtSurfaceKey = "PANORAMIC" | "STANDARD" | "SINGLES" | "MULTISPORT";
type WeekdayKey =
  | "MONDAY"
  | "TUESDAY"
  | "WEDNESDAY"
  | "THURSDAY"
  | "FRIDAY"
  | "SATURDAY"
  | "SUNDAY";
type ReservationTypeKey = "PLAY" | "CLASS" | "TOURNAMENT" | "BLOCKED";
type ReservationStatusKey = "PENDING" | "CONFIRMED" | "CANCELED" | "COMPLETED";

export type AppMessages = {
  metadata: {
    title: string;
    description: string;
  };
  common: {
    appName: string;
    admin: string;
    tournaments: string;
    courts: string;
    groups: string;
    reservations: string;
    users: string;
    create: string;
    save: string;
    reset: string;
    actions: string;
    role: string;
    teacher: string;
    level: string;
    schedule: string;
    price: string;
    active: string;
    surface: string;
    indoor: string;
    availability: string;
    type: string;
    start: string;
    end: string;
    name: string;
    slug: string;
    email: string;
    startDate: string;
    endDate: string;
    city: string;
    status: string;
    data: string;
    categories: string;
    rules: string;
    unknownCity: string;
    noLocation: string;
  };
  localeSwitcher: {
    label: string;
    es: string;
    en: string;
  };
  publicHome: {
    title: string;
    subtitle: string;
    adminCta: string;
    empty: string;
  };
  clubHome: {
    badge: string;
    subtitle: string;
    allTournamentsCta: string;
    empty: string;
  };
  publicTournament: {
    backToClub: string;
    noCategories: string;
    noRules: string;
  };
  adminNav: {
    dashboard: string;
    courts: string;
    groups: string;
    reservations: string;
    users: string;
    workspace: string;
    workspaceDescription: string;
    quickActions: string;
    newTournament: string;
    focusTitle: string;
    focusDescription: string;
    signOut: string;
  };
  adminDashboard: {
    eyebrow: string;
    title: string;
    subtitle: string;
    pulse: string;
    heroTitle: string;
    heroDescription: string;
    nextBlockTitle: string;
    nextBlockDescription: string;
    nextUp: string;
    openTournament: string;
    latestTournaments: string;
    latestTournamentsDescription: string;
    createTournament: string;
    viewAll: string;
    empty: string;
    stats: {
      total: string;
      totalDetail: string;
      published: string;
      publishedDetail: string;
      draft: string;
      draftDetail: string;
    };
    quickLinks: {
      manage: string;
      manageDetail: string;
      create: string;
      createDetail: string;
    };
  };
  adminTournaments: {
    title: string;
    subtitle: string;
    newButton: string;
    empty: string;
  };
  adminCourts: {
    title: string;
    subtitle: string;
    createTitle: string;
    createDescription: string;
    empty: string;
    createButton: string;
    createError: string;
    namePlaceholder: string;
    descriptionPlaceholder: string;
  };
  adminClassGroups: {
    title: string;
    subtitle: string;
    createTitle: string;
    createDescription: string;
    createButton: string;
    createError: string;
    empty: string;
    namePlaceholder: string;
    teacherPlaceholder: string;
    levelPlaceholder: string;
    addSchedule: string;
  };
  adminReservations: {
    title: string;
    subtitle: string;
    agendaTitle: string;
    agendaDescription: string;
    previousWeek: string;
    currentWeek: string;
    nextWeek: string;
    busyCourts: string;
    pendingAssignments: string;
    recentTitle: string;
    recentDescription: string;
    freeSlot: string;
    unassignedSchedulesTitle: string;
    unassignedSchedulesDescription: string;
    createTitle: string;
    createDescription: string;
    createButton: string;
    createError: string;
    empty: string;
    titlePlaceholder: string;
    customerPlaceholder: string;
  };
  adminUsers: {
    title: string;
    subtitle: string;
    addTitle: string;
    addDescription: string;
    addButton: string;
    addError: string;
    empty: string;
    emailPlaceholder: string;
    namePlaceholder: string;
    saveMember: string;
    saveError: string;
  };
  adminTournamentDetail: {
    notFound: string;
    publicUrl: string;
    emptyCategories: string;
    posterEditorTitle: string;
    posterEditorDescription: string;
    posterEditorLoading: string;
  };
  adminTournamentNew: {
    title: string;
    subtitle: string;
    createButton: string;
    createError: string;
    namePlaceholder: string;
    slugPlaceholder: string;
  };
  login: {
    title: string;
    subtitle: string;
    submit: string;
    loading: string;
  };
  tournamentStatus: Record<TournamentStatusKey, string>;
  categoryFormat: Record<CategoryFormatKey, string>;
  courtSurface: Record<CourtSurfaceKey, string>;
  weekday: Record<WeekdayKey, string>;
  reservationType: Record<ReservationTypeKey, string>;
  reservationStatus: Record<ReservationStatusKey, string>;
};

export const messages: Record<Locale, AppMessages> = {
  es: {
    metadata: {
      title: "Gestión de torneos de pádel",
      description: "Plataforma SaaS para gestión y publicación de torneos de pádel",
    },
    common: {
      appName: "Padel Tournaments",
      admin: "Admin",
      tournaments: "Torneos",
      courts: "Pistas",
      groups: "Grupos",
      reservations: "Reservas",
      users: "Usuarios",
      create: "Crear",
      save: "Guardar",
      reset: "Restablecer",
      actions: "Acciones",
      role: "Rol",
      teacher: "Profesor/a",
      level: "Nivel",
      schedule: "Horario",
      price: "Precio",
      active: "Activo",
      surface: "Superficie",
      indoor: "Indoor",
      availability: "Disponibilidad",
      type: "Tipo",
      start: "Inicio",
      end: "Fin",
      name: "Nombre",
      slug: "Slug",
      email: "Email",
      startDate: "Fecha inicio",
      endDate: "Fecha fin",
      city: "Ciudad",
      status: "Estado",
      data: "Datos",
      categories: "Categorías",
      rules: "Normativa",
      unknownCity: "—",
      noLocation: "Ubicación no indicada",
    },
    localeSwitcher: {
      label: "Idioma",
      es: "Español",
      en: "Inglés",
    },
    publicHome: {
      title: "Torneos",
      subtitle: "Listado público de torneos publicados.",
      adminCta: "Ir al panel",
      empty: "No hay torneos publicados todavía.",
    },
    clubHome: {
      badge: "Club",
      subtitle: "Torneos publicados",
      allTournamentsCta: "Ver todos los torneos",
      empty: "Este club no tiene torneos publicados todavía.",
    },
    publicTournament: {
      backToClub: "Volver al club",
      noCategories: "Aún no hay categorías.",
      noRules: "Sin normativa publicada.",
    },
    adminNav: {
      dashboard: "Dashboard",
      courts: "Pistas",
      groups: "Grupos",
      reservations: "Reservas",
      users: "Usuarios",
      workspace: "Workspace",
      workspaceDescription: "Operativa del club, torneos activos y acceso rápido a la gestión.",
      quickActions: "Acciones rápidas",
      newTournament: "Nuevo torneo",
      focusTitle: "Enfoque del día",
      focusDescription: "Prioriza publicación, categorías y flujo competitivo antes de abrir inscripciones.",
      signOut: "Salir",
    },
    adminDashboard: {
      eyebrow: "Centro de control",
      title: "Dashboard",
      subtitle: "Visión operativa del club con acceso rápido a torneos, estado de publicación y próximos hitos.",
      pulse: "Live setup",
      heroTitle: "Un panel limpio, rápido y preparado para escalar la gestión de torneos.",
      heroDescription: "Este dashboard ya marca una base visual profesional: métricas claras, accesos directos y contexto útil para trabajar sin fricción.",
      nextBlockTitle: "Próximo movimiento",
      nextBlockDescription: "La siguiente referencia operativa para seguir construyendo el torneo.",
      nextUp: "Siguiente",
      openTournament: "Abrir torneo",
      latestTournaments: "Últimos torneos",
      latestTournamentsDescription: "Vista rápida de actividad reciente y acceso directo a cada torneo.",
      createTournament: "Crear torneo",
      empty: "Aún no hay torneos en este club.",
      viewAll: "Ver todos",
      stats: {
        total: "Torneos",
        totalDetail: "Inventario total en el workspace",
        published: "Publicados",
        publishedDetail: "Ya visibles en la web pública",
        draft: "Borradores",
        draftDetail: "Pendientes de completar o publicar",
      },
      quickLinks: {
        manage: "Gestionar torneos",
        manageDetail: "Accede al listado completo y entra al detalle de cada torneo.",
        create: "Crear un nuevo torneo",
        createDetail: "Inicia un nuevo flujo y deja la estructura lista para categorías y fases.",
      },
    },
    adminTournaments: {
      title: "Torneos",
      subtitle: "Listado del club (borradores y publicados).",
      newButton: "Nuevo",
      empty: "No hay torneos todavía.",
    },
    adminCourts: {
      title: "Pistas",
      subtitle: "Administra las pistas del club para reservas, clases y operativa diaria.",
      createTitle: "Nueva pista",
      createDescription: "Crea una pista y déjala lista para reservas y asignación de horarios.",
      createButton: "Crear pista",
      createError: "No se pudo crear la pista.",
      empty: "Todavía no hay pistas registradas.",
      namePlaceholder: "Pista Central",
      descriptionPlaceholder: "Panorámica, cristal completo, ideal para partidos y clases premium.",
    },
    adminClassGroups: {
      title: "Grupos",
      subtitle: "Gestiona grupos de clase y su planificación recurrente por días y franjas.",
      createTitle: "Nuevo grupo",
      createDescription: "Define el grupo, profesor, precio y las franjas semanales de entrenamiento.",
      createButton: "Crear grupo",
      createError: "No se pudo crear el grupo.",
      empty: "Todavía no hay grupos de clase.",
      namePlaceholder: "Adultos iniciación tarde",
      teacherPlaceholder: "Marina López",
      levelPlaceholder: "Iniciación / Intermedio",
      addSchedule: "Añadir horario",
    },
    adminReservations: {
      title: "Reservas",
      subtitle: "Controla la ocupación real de pistas y la cuantía económica de cada reserva.",
      agendaTitle: "Agenda operativa semanal",
      agendaDescription: "Cruza reservas, clases y partidos para mostrar la disponibilidad real de cada pista.",
      previousWeek: "Semana anterior",
      currentWeek: "Semana actual",
      nextWeek: "Semana siguiente",
      busyCourts: "Pistas ocupadas",
      pendingAssignments: "Horarios sin pista",
      recentTitle: "Reservas registradas",
      recentDescription: "Detalle cronológico de reservas creadas y su estado actual.",
      freeSlot: "Libre",
      unassignedSchedulesTitle: "Clases pendientes de pista",
      unassignedSchedulesDescription: "Estos horarios están activos esta semana, pero todavía no bloquean ninguna pista.",
      createTitle: "Nueva reserva",
      createDescription: "Una reserva bloquea la pista en una franja concreta, ya sea para juego, clase o evento.",
      createButton: "Crear reserva",
      createError: "No se pudo crear la reserva.",
      empty: "No hay reservas programadas.",
      titlePlaceholder: "Clase privada / Partido socios / Bloqueo mantenimiento",
      customerPlaceholder: "Nombre del cliente o referencia",
    },
    adminUsers: {
      title: "Usuarios",
      subtitle: "Asigna privilegios, activa o desactiva accesos y administra el equipo del club.",
      addTitle: "Añadir usuario al club",
      addDescription: "Vincula un usuario por email y asigna su rol operativo dentro del club.",
      addButton: "Añadir usuario",
      addError: "No se pudo añadir el usuario.",
      empty: "No hay usuarios vinculados todavía.",
      emailPlaceholder: "empleado@club.com",
      namePlaceholder: "Nombre visible",
      saveMember: "Guardar cambios",
      saveError: "No se pudo actualizar el usuario.",
    },
    adminTournamentDetail: {
      notFound: "Torneo no encontrado.",
      publicUrl: "URL pública",
      emptyCategories: "—",
      posterEditorTitle: "Editor de cartel",
      posterEditorDescription: "Primera integración de react-konva para componer fondo, textos e imágenes y exportar PNG.",
      posterEditorLoading: "Cargando editor de cartel...",
    },
    adminTournamentNew: {
      title: "Crear torneo",
      subtitle: "Formulario mínimo (MVP). Añadiremos cartel, categorías, precios por categoría, etc.",
      createButton: "Crear",
      createError: "No se pudo crear el torneo.",
      namePlaceholder: "Open Verano 2026",
      slugPlaceholder: "open-verano-2026",
    },
    login: {
      title: "Acceso",
      subtitle: "Login de desarrollo (Credentials). En producción, sustitúyelo por OAuth/Email.",
      submit: "Entrar",
      loading: "Entrando...",
    },
    tournamentStatus: {
      DRAFT: "Borrador",
      OPEN_REGISTRATION: "Inscripción abierta",
      CLOSED_REGISTRATION: "Inscripción cerrada",
      IN_PLAY: "En juego",
      FINISHED: "Finalizado",
      CANCELED: "Cancelado",
    },
    categoryFormat: {
      SINGLE_ELIMINATION: "Eliminatoria",
      GROUP_STAGE: "Fase de grupos",
      GROUPS_THEN_ELIMINATION: "Grupos + eliminatoria",
    },
    courtSurface: {
      PANORAMIC: "Panorámica",
      STANDARD: "Estándar",
      SINGLES: "Individual",
      MULTISPORT: "Multideporte",
    },
    weekday: {
      MONDAY: "Lunes",
      TUESDAY: "Martes",
      WEDNESDAY: "Miércoles",
      THURSDAY: "Jueves",
      FRIDAY: "Viernes",
      SATURDAY: "Sábado",
      SUNDAY: "Domingo",
    },
    reservationType: {
      PLAY: "Juego",
      CLASS: "Clase",
      TOURNAMENT: "Torneo",
      BLOCKED: "Bloqueo",
    },
    reservationStatus: {
      PENDING: "Pendiente",
      CONFIRMED: "Confirmada",
      CANCELED: "Cancelada",
      COMPLETED: "Completada",
    },
  },
  en: {
    metadata: {
      title: "Padel tournament management",
      description: "SaaS platform to manage and publish padel tournaments",
    },
    common: {
      appName: "Padel Tournaments",
      admin: "Admin",
      tournaments: "Tournaments",
      courts: "Courts",
      groups: "Groups",
      reservations: "Reservations",
      users: "Users",
      create: "Create",
      save: "Save",
      reset: "Reset",
      actions: "Actions",
      role: "Role",
      teacher: "Coach",
      level: "Level",
      schedule: "Schedule",
      price: "Price",
      active: "Active",
      surface: "Surface",
      indoor: "Indoor",
      availability: "Availability",
      type: "Type",
      start: "Start",
      end: "End",
      name: "Name",
      slug: "Slug",
      email: "Email",
      startDate: "Start date",
      endDate: "End date",
      city: "City",
      status: "Status",
      data: "Details",
      categories: "Categories",
      rules: "Rules",
      unknownCity: "—",
      noLocation: "Location not specified",
    },
    localeSwitcher: {
      label: "Language",
      es: "Spanish",
      en: "English",
    },
    publicHome: {
      title: "Tournaments",
      subtitle: "Public list of published tournaments.",
      adminCta: "Open admin",
      empty: "There are no published tournaments yet.",
    },
    clubHome: {
      badge: "Club",
      subtitle: "Published tournaments",
      allTournamentsCta: "View all tournaments",
      empty: "This club has no published tournaments yet.",
    },
    publicTournament: {
      backToClub: "Back to club",
      noCategories: "There are no categories yet.",
      noRules: "No published rules.",
    },
    adminNav: {
      dashboard: "Dashboard",
      courts: "Courts",
      groups: "Groups",
      reservations: "Reservations",
      users: "Users",
      workspace: "Workspace",
      workspaceDescription: "Club operations, active tournaments and fast access to management tools.",
      quickActions: "Quick actions",
      newTournament: "New tournament",
      focusTitle: "Today focus",
      focusDescription: "Prioritize publishing, categories and competition flow before opening registrations.",
      signOut: "Sign out",
    },
    adminDashboard: {
      eyebrow: "Control center",
      title: "Dashboard",
      subtitle: "Operational club overview with fast access to tournaments, publishing status and next milestones.",
      pulse: "Live setup",
      heroTitle: "A clean, fast admin panel ready to scale tournament operations.",
      heroDescription: "This dashboard already sets a professional visual foundation: clear metrics, quick actions and useful context to work without friction.",
      nextBlockTitle: "Next move",
      nextBlockDescription: "The next operational reference to keep building the tournament.",
      nextUp: "Next",
      openTournament: "Open tournament",
      latestTournaments: "Latest tournaments",
      latestTournamentsDescription: "Quick view of recent activity with direct access to each tournament.",
      createTournament: "Create tournament",
      empty: "There are no tournaments in this club yet.",
      viewAll: "View all",
      stats: {
        total: "Tournaments",
        totalDetail: "Total inventory in the workspace",
        published: "Published",
        publishedDetail: "Already visible on the public website",
        draft: "Drafts",
        draftDetail: "Pending completion or publication",
      },
      quickLinks: {
        manage: "Manage tournaments",
        manageDetail: "Open the full list and jump into each tournament detail page.",
        create: "Create a new tournament",
        createDetail: "Start a new flow and prepare the structure for categories and phases.",
      },
    },
    adminTournaments: {
      title: "Tournaments",
      subtitle: "Club list (drafts and published).",
      newButton: "New",
      empty: "There are no tournaments yet.",
    },
    adminCourts: {
      title: "Courts",
      subtitle: "Manage club courts for bookings, lessons and daily operations.",
      createTitle: "New court",
      createDescription: "Create a court and prepare it for bookings and schedule allocation.",
      createButton: "Create court",
      createError: "The court could not be created.",
      empty: "There are no courts yet.",
      namePlaceholder: "Center Court",
      descriptionPlaceholder: "Panoramic court, full glass, ideal for matches and premium lessons.",
    },
    adminClassGroups: {
      title: "Groups",
      subtitle: "Manage lesson groups and their recurring weekly schedule.",
      createTitle: "New group",
      createDescription: "Define the group, coach, pricing and weekly training slots.",
      createButton: "Create group",
      createError: "The group could not be created.",
      empty: "There are no class groups yet.",
      namePlaceholder: "Adult beginners evening",
      teacherPlaceholder: "Marina Lopez",
      levelPlaceholder: "Beginner / Intermediate",
      addSchedule: "Add schedule",
    },
    adminReservations: {
      title: "Reservations",
      subtitle: "Control real court occupancy and the monetary amount of each booking.",
      agendaTitle: "Weekly operations board",
      agendaDescription: "Merge bookings, class schedules and matches to show real availability per court.",
      previousWeek: "Previous week",
      currentWeek: "Current week",
      nextWeek: "Next week",
      busyCourts: "Busy courts",
      pendingAssignments: "Schedules without court",
      recentTitle: "Recorded reservations",
      recentDescription: "Chronological detail of created reservations and their current status.",
      freeSlot: "Free",
      unassignedSchedulesTitle: "Classes awaiting court assignment",
      unassignedSchedulesDescription: "These schedules are active this week but do not block any court yet.",
      createTitle: "New reservation",
      createDescription: "A reservation blocks the court for a specific slot, whether for play, class or event.",
      createButton: "Create reservation",
      createError: "The reservation could not be created.",
      empty: "There are no scheduled reservations.",
      titlePlaceholder: "Private lesson / Member match / Maintenance block",
      customerPlaceholder: "Customer name or reference",
    },
    adminUsers: {
      title: "Users",
      subtitle: "Assign privileges, activate or deactivate access and manage the club team.",
      addTitle: "Add user to club",
      addDescription: "Link a user by email and assign an operational role inside the club.",
      addButton: "Add user",
      addError: "The user could not be added.",
      empty: "There are no linked users yet.",
      emailPlaceholder: "staff@club.com",
      namePlaceholder: "Visible name",
      saveMember: "Save changes",
      saveError: "The user could not be updated.",
    },
    adminTournamentDetail: {
      notFound: "Tournament not found.",
      publicUrl: "Public URL",
      emptyCategories: "—",
      posterEditorTitle: "Poster editor",
      posterEditorDescription: "First react-konva integration to compose background, texts and images and export PNG.",
      posterEditorLoading: "Loading poster editor...",
    },
    adminTournamentNew: {
      title: "Create tournament",
      subtitle: "Minimal MVP form. Poster, categories, per-category pricing and more will be added next.",
      createButton: "Create",
      createError: "The tournament could not be created.",
      namePlaceholder: "Summer Open 2026",
      slugPlaceholder: "summer-open-2026",
    },
    login: {
      title: "Sign in",
      subtitle: "Development login (Credentials). Replace it with OAuth/Email in production.",
      submit: "Sign in",
      loading: "Signing in...",
    },
    tournamentStatus: {
      DRAFT: "Draft",
      OPEN_REGISTRATION: "Registration open",
      CLOSED_REGISTRATION: "Registration closed",
      IN_PLAY: "In play",
      FINISHED: "Finished",
      CANCELED: "Canceled",
    },
    categoryFormat: {
      SINGLE_ELIMINATION: "Single elimination",
      GROUP_STAGE: "Group stage",
      GROUPS_THEN_ELIMINATION: "Groups + elimination",
    },
    courtSurface: {
      PANORAMIC: "Panoramic",
      STANDARD: "Standard",
      SINGLES: "Singles",
      MULTISPORT: "Multi-sport",
    },
    weekday: {
      MONDAY: "Monday",
      TUESDAY: "Tuesday",
      WEDNESDAY: "Wednesday",
      THURSDAY: "Thursday",
      FRIDAY: "Friday",
      SATURDAY: "Saturday",
      SUNDAY: "Sunday",
    },
    reservationType: {
      PLAY: "Play",
      CLASS: "Class",
      TOURNAMENT: "Tournament",
      BLOCKED: "Blocked",
    },
    reservationStatus: {
      PENDING: "Pending",
      CONFIRMED: "Confirmed",
      CANCELED: "Canceled",
      COMPLETED: "Completed",
    },
  },
};
