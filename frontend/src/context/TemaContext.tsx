import {
    createContext,
    useContext,
    useEffect,
    useState,
    type ReactNode
} from "react";

type Tema = "claro" | "oscuro";

interface TemaContexto {
    tema: Tema;
    alternarTema: () => void;
}

const ContextoTema = createContext<TemaContexto | undefined>(undefined);

function temaInicial(): Tema {
    const guardado = localStorage.getItem("stageup_tema");

    if (guardado === "claro" || guardado === "oscuro") {
        return guardado;
    }

    return window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "oscuro"
        : "claro";
}

export function TemaProvider({ children }: { children: ReactNode }) {
    const [tema, setTema] = useState<Tema>(temaInicial);

    useEffect(() => {
        document.documentElement.dataset.theme = tema;
        document.documentElement.style.colorScheme = tema === "oscuro" ? "dark" : "light";
        localStorage.setItem("stageup_tema", tema);
    }, [tema]);

    function alternarTema() {
        setTema((actual) => actual === "claro" ? "oscuro" : "claro");
    }

    return (
        <ContextoTema.Provider value={{ tema, alternarTema }}>
            {children}
        </ContextoTema.Provider>
    );
}

export function useTema() {
    const contexto = useContext(ContextoTema);

    if (!contexto) {
        throw new Error("useTema debe utilizarse dentro de TemaProvider.");
    }

    return contexto;
}
