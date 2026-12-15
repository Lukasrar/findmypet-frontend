import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";

const englishTranslations = {
  profile: "Profile",
  signOut: "Sign out",
  myPets: "My pets",
  lostPets: "Lost pets",
  howItWorks: "How it works",
  signIn: "Sign in",
  createAccount: "Create account",
  loading: "Loading...",
  loadError: "Unable to load information.",
  tryAgain: "Try again",
  emptyTitle: "Nothing here yet",
  emptyDescription: "When information is available, it will appear here.",
  whatsappContact: "Contact via WhatsApp",
  signInOrCreate: "Sign in or create your account",
  authenticationComingSoon: "Authentication will be built in a future step.",
  recoverPassword: "Recover password",
  recoveryComingSoon: "Account recovery will be built in a future step.",
  myPetsDescription: "Your pets and their QR codes will appear here.",
  registerPet: "Register a pet",
  petRegistrationComingSoon: "The pet registration form will be built in a future step.",
  editPet: "Edit pet",
  petEditingComingSoon: "The pet editing form will be built in a future step.",
  petDetails: "Pet details",
  petDetailsDescription: "Information and QR code scans will appear here.",
  identifiedPet: "Identified pet",
  identifiedPetDescription: "This will be the public page opened when a QR code is scanned.",
  lostPetsDescription: "Pets marked as lost will appear in this public list.",
  myProfile: "My profile",
  profileDescription: "Your account information will be managed here.",
  nextTask: "This page is ready for implementation in a future task.",
  comingSoon: "Coming soon",
  peaceOfMind: "More peace of mind for you and your pet",
  lostPetHeadline: "If they get lost, they’ll be easier to find.",
  qrTagDescription: "A QR code tag connects the person who finds your pet directly to you.",
  createFreeAccount: "Create a free account",
  viewLostPets: "View lost pets",
  reunionStartsHere: "A reunion starts here",
  qrContactDescription: "The QR code shows essential pet information and lets people contact you on WhatsApp.",
  howItWorksDescription: "Register your pet, attach the QR code to their collar, and get notified when someone scans it.",
} as const;

export type TranslationKey = keyof typeof englishTranslations;
export type Language = "en" | "pt";

const portugueseTranslations: Record<TranslationKey, string> = {
  profile: "Perfil",
  signOut: "Sair",
  myPets: "Meus pets",
  lostPets: "Pets perdidos",
  howItWorks: "Como funciona",
  signIn: "Entrar",
  createAccount: "Criar conta",
  loading: "Carregando...",
  loadError: "Não foi possível carregar as informações.",
  tryAgain: "Tentar novamente",
  emptyTitle: "Nada por aqui ainda",
  emptyDescription: "Quando houver informações, elas aparecerão nesta área.",
  whatsappContact: "Falar pelo WhatsApp",
  signInOrCreate: "Entre ou crie sua conta",
  authenticationComingSoon: "A área de autenticação será construída na próxima etapa.",
  recoverPassword: "Recuperar senha",
  recoveryComingSoon: "A recuperação de acesso será construída na próxima etapa.",
  myPetsDescription: "Seus pets e respectivos QR codes aparecerão aqui.",
  registerPet: "Cadastrar pet",
  petRegistrationComingSoon: "O formulário de cadastro do pet será construído na próxima etapa.",
  editPet: "Editar pet",
  petEditingComingSoon: "O formulário de edição do pet será construído na próxima etapa.",
  petDetails: "Detalhes do pet",
  petDetailsDescription: "As informações e leituras do QR code aparecerão aqui.",
  identifiedPet: "Pet identificado",
  identifiedPetDescription: "Esta será a página pública acessada ao escanear o QR code.",
  lostPetsDescription: "Pets marcados como perdidos aparecerão nesta lista pública.",
  myProfile: "Meu perfil",
  profileDescription: "As informações da sua conta serão gerenciadas aqui.",
  nextTask: "Esta tela está preparada para receber a implementação da próxima tarefa.",
  comingSoon: "Em breve",
  peaceOfMind: "Mais tranquilidade para você e seu pet",
  lostPetHeadline: "Se ele se perder, fica mais fácil encontrar.",
  qrTagDescription: "Uma plaquinha com QR code conecta quem encontrou seu pet diretamente a você.",
  createFreeAccount: "Criar conta grátis",
  viewLostPets: "Ver pets perdidos",
  reunionStartsHere: "Um reencontro começa aqui",
  qrContactDescription: "O QR code mostra as informações essenciais do pet e permite contato pelo WhatsApp.",
  howItWorksDescription: "Cadastre seu pet, coloque o QR code na coleira e receba um aviso quando alguém escanear.",
};

const translations: Record<Language, Record<TranslationKey, string>> = {
  en: englishTranslations,
  pt: portugueseTranslations,
};

interface I18nContextValue {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: TranslationKey) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

function getBrowserLanguage(): Language {
  return navigator.language.toLowerCase().startsWith("pt") ? "pt" : "en";
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(getBrowserLanguage);
  const value = useMemo<I18nContextValue>(
    () => ({
      language,
      setLanguage,
      t: (key) => translations[language][key],
    }),
    [language],
  );

  useEffect(() => {
    document.documentElement.lang = language === "pt" ? "pt-BR" : "en";
  }, [language]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n must be used within an I18nProvider");
  }
  return context;
}
