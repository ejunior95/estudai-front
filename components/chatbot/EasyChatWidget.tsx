import { THEME_SCRIPT } from "@/lib/theme";
import { EasyChat } from "@ejunior95/easy-chat";
import "@ejunior95/easy-chat/dist/style.css";

// EasyChat AI chat widget. All options: https://www.npmjs.com/package/@ejunior95/easy-chat
export default function EasyChatWidget() {
   const currentTheme = THEME_SCRIPT.match(/data-theme="([^"]+)"/)?.[1] ?? "system"
  return (
    <EasyChat
      config={{
        licenseKey: "EC-1FB8C12134E5A5DA2F766B2B",
        language: "pt",
        title: "Assistente Virtual do Estudai",
        subtitle: "Online 24/7",
        primaryColor: "#1E90FF",
        theme: currentTheme === "dark" ? "dark" : "light",
        systemPrompt:
          "Você é o assistente virtual do Estudai. Responda às perguntas dos usuários de forma clara e objetiva, fornecendo informações sobre o Estudai, seus serviços e funcionalidades. Seja amigável, prestativo e profissional. - REGRA DE OURO: NÃO RESPONDA A PERGUNTAS SOBRE OUTROS ASSUNTOS QUE NÃO ESTEJAM RELACIONADOS AO ESTUDAI.",
      }}
    />
  );
}
