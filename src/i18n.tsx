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
  authTagline: "Every pet deserves to find their way home",
  authFreeTitle: "Caring for the ones you love is free.",
  authFreeDescription: "Create an account, add your pets, and help anyone who finds their tag get in touch with you.",
  authSampleName: "Luna",
  authSampleDescription: "Her identification, always with her",
  authCreateTab: "Create account",
  authLoginTab: "Sign in",
  authRegisterTitle: "Create your free account",
  authLoginTitle: "Welcome back",
  authRegisterSubtitle: "Start protecting your pets in just a few minutes.",
  authLoginSubtitle: "Sign in to manage your pets and their tags.",
  authName: "Full name",
  authUsername: "Username",
  authEmail: "Email",
  authPhone: "Phone / WhatsApp",
  authPhoneHint: "This is the contact shown on your pet's public page.",
  authCity: "City",
  authPostalCode: "ZIP / postal code",
  authPassword: "Password",
  authConfirmPassword: "Confirm password",
  authPhoto: "Profile photo (optional)",
  authUpload: "Choose photo",
  authSkip: "Skip",
  authPhotoHint: "JPEG, PNG, or WebP, up to 5 MB.",
  authPhotoNotSupported: "The current API does not accept photo uploads yet.",
  authSubmitRegister: "Create free account",
  authIdentifier: "Email",
  authSubmitLogin: "Sign in",
  authForgot: "Forgot password?",
  authHaveAccount: "Already have an account?",
  authNoAccount: "Don't have an account yet?",
  authChooseLogin: "Sign in",
  authChooseRegister: "Create a free account",
  authRequiredPhone: "Enter your phone/WhatsApp number so people can contact you.",
  authNameLength: "Name must be between 2 and 100 characters.",
  authUsernameLength: "Username must be between 3 and 50 characters.",
  authUsernameFormat: "Use only letters, numbers, periods, hyphens, or underscores.",
  authEmailTooLong: "Email must be 50 characters or fewer.",
  authCityTooLong: "City must be 50 characters or fewer.",
  authPasswordTooLong: "Password must be 72 characters or fewer.",
  authPhoneFormat: "Use international format, for example +5511999999999.",
  authZipCodeFormat: "Enter a valid ZIP code, with or without a hyphen.",
  authRequiredField: "This field is required.",
  authInvalidEmail: "Enter a valid email address.",
  authPasswordMismatch: "Passwords do not match.",
  authInvalidPhoto: "Choose a JPEG, PNG, or WebP image.",
  authPhotoTooLarge: "The photo must be 5 MB or smaller.",
  authLoginError: "Unable to sign in. Check your details and try again.",
  authRegisterError: "Unable to create your account. Check your details and try again.",
  authRequiredPassword: "Password must be at least 8 characters.",
  authLoading: "Please wait...",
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
  authTagline: "Cada pet merece voltar pra casa",
  authFreeTitle: "Cuidar de quem você ama é grátis.",
  authFreeDescription: "Crie sua conta, cadastre seus pets e ajude quem encontrar a plaquinha a entrar em contato com você.",
  authSampleName: "Luna",
  authSampleDescription: "Sua identificação sempre com ela",
  authCreateTab: "Criar conta",
  authLoginTab: "Entrar",
  authRegisterTitle: "Crie sua conta grátis",
  authLoginTitle: "Que bom ter você de volta",
  authRegisterSubtitle: "Comece a proteger seus pets em poucos minutos.",
  authLoginSubtitle: "Entre para gerenciar seus pets e suas plaquinhas.",
  authName: "Nome completo",
  authUsername: "Nome de usuário",
  authEmail: "Email",
  authPhone: "Telefone / WhatsApp",
  authPhoneHint: "Este será o contato exibido na página pública do seu pet.",
  authCity: "Cidade",
  authPostalCode: "CEP",
  authPassword: "Senha",
  authConfirmPassword: "Confirmar senha",
  authPhoto: "Foto do tutor (opcional)",
  authUpload: "Escolher foto",
  authSkip: "Pular",
  authPhotoHint: "JPEG, PNG ou WebP, até 5 MB.",
  authPhotoNotSupported: "A API atual ainda não recebe uploads de fotos.",
  authSubmitRegister: "Criar conta grátis",
  authIdentifier: "Email",
  authSubmitLogin: "Entrar",
  authForgot: "Esqueci minha senha",
  authHaveAccount: "Já tem uma conta?",
  authNoAccount: "Ainda não tem uma conta?",
  authChooseLogin: "Entrar",
  authChooseRegister: "Criar conta grátis",
  authRequiredPhone: "Informe seu telefone/WhatsApp para que possam falar com você.",
  authNameLength: "O nome deve ter entre 2 e 100 caracteres.",
  authUsernameLength: "O nome de usuário deve ter entre 3 e 50 caracteres.",
  authUsernameFormat: "Use apenas letras, números, ponto, hífen ou sublinhado.",
  authEmailTooLong: "O email deve ter no máximo 50 caracteres.",
  authCityTooLong: "A cidade deve ter no máximo 50 caracteres.",
  authPasswordTooLong: "A senha deve ter no máximo 72 caracteres.",
  authPhoneFormat: "Use o formato internacional, por exemplo +5511999999999.",
  authZipCodeFormat: "Informe um CEP válido, com ou sem hífen.",
  authRequiredField: "Campo obrigatório.",
  authInvalidEmail: "Informe um email válido.",
  authPasswordMismatch: "As senhas não conferem.",
  authInvalidPhoto: "Escolha uma imagem JPEG, PNG ou WebP.",
  authPhotoTooLarge: "A foto deve ter no máximo 5 MB.",
  authLoginError: "Não foi possível entrar. Confira seus dados e tente novamente.",
  authRegisterError: "Não foi possível criar sua conta. Confira os dados e tente novamente.",
  authRequiredPassword: "A senha deve ter pelo menos 8 caracteres.",
  authLoading: "Aguarde...",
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
