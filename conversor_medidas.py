import tkinter as tk
from tkinter import ttk, messagebox


UNIDADES = {
    "Polegada": "in",
    "Milímetro": "mm",
    "Centímetro": "cm",
}

# Fatores para conversão para milímetros
PARA_MM = {
    "in": 25.4,
    "mm": 1.0,
    "cm": 10.0,
}

FRACOES_RAPIDAS = [
    "1/8",
    "3/16",
    "1/4",
    "5/16",
    "3/8",
    "1/2",
    "5/8",
    "3/4",
    '1"',
]


class ConversorMedidasApp(tk.Tk):
    def __init__(self):
        super().__init__()
        self.title("Conversor de Medidas - Polegada / MM / CM")
        self.configure(bg="#f3f4f6")
        self.resizable(True, True)
        self.minsize(470, 380)

        self.valor_var = tk.StringVar()
        self.origem_var = tk.StringVar(value="Polegada")
        self.destino_var = tk.StringVar(value="Milímetro")
        self.resultado_var = tk.StringVar(value="Resultado: -")

        self._estilos()
        self._montar_interface()
        self._centralizar_janela(520, 420)

    def _estilos(self):
        estilo = ttk.Style(self)
        estilo.theme_use("clam")

        estilo.configure("TFrame", background="#f3f4f6")
        estilo.configure("Card.TFrame", background="#ffffff", relief="flat")
        estilo.configure("Titulo.TLabel", background="#ffffff", foreground="#111827", font=("Segoe UI", 12, "bold"))
        estilo.configure("Texto.TLabel", background="#ffffff", foreground="#374151", font=("Segoe UI", 10))
        estilo.configure("Resultado.TLabel", background="#eef2ff", foreground="#1d4ed8", font=("Segoe UI", 13, "bold"), padding=10)
        estilo.configure("TButton", font=("Segoe UI", 10), padding=6)
        estilo.configure("Acento.TButton", background="#2563eb", foreground="white")
        estilo.map("Acento.TButton", background=[("active", "#1d4ed8")])

    def _montar_interface(self):
        container = ttk.Frame(self, style="TFrame", padding=16)
        container.pack(fill="both", expand=True)

        card = ttk.Frame(container, style="Card.TFrame", padding=16)
        card.pack(fill="both", expand=True)

        ttk.Label(card, text="Conversor de Medidas", style="Titulo.TLabel").grid(row=0, column=0, columnspan=3, sticky="w", pady=(0, 12))

        ttk.Label(card, text="Valor:", style="Texto.TLabel").grid(row=1, column=0, sticky="w")
        entrada = ttk.Entry(card, textvariable=self.valor_var, font=("Segoe UI", 11))
        entrada.grid(row=2, column=0, columnspan=3, sticky="ew", pady=(4, 12))
        entrada.focus()

        ttk.Label(card, text="De:", style="Texto.TLabel").grid(row=3, column=0, sticky="w")
        ttk.Label(card, text="Para:", style="Texto.TLabel").grid(row=3, column=1, sticky="w")

        origem_menu = ttk.Combobox(card, textvariable=self.origem_var, values=list(UNIDADES.keys()), state="readonly")
        origem_menu.grid(row=4, column=0, sticky="ew", padx=(0, 8), pady=(4, 12))

        destino_menu = ttk.Combobox(card, textvariable=self.destino_var, values=list(UNIDADES.keys()), state="readonly")
        destino_menu.grid(row=4, column=1, sticky="ew", padx=(0, 8), pady=(4, 12))

        botoes = ttk.Frame(card, style="Card.TFrame")
        botoes.grid(row=4, column=2, sticky="e", pady=(4, 12))

        ttk.Button(botoes, text="Converter", style="Acento.TButton", command=self.converter).pack(side="top", fill="x")
        ttk.Button(botoes, text="Limpar", command=self.limpar).pack(side="top", fill="x", pady=(8, 0))

        ttk.Label(card, textvariable=self.resultado_var, style="Resultado.TLabel", anchor="center").grid(row=5, column=0, columnspan=3, sticky="ew", pady=(0, 12))

        ttk.Label(card, text="Conversões rápidas (polegada → mm):", style="Texto.TLabel").grid(row=6, column=0, columnspan=3, sticky="w", pady=(0, 6))

        frame_rapido = ttk.Frame(card, style="Card.TFrame")
        frame_rapido.grid(row=7, column=0, columnspan=3, sticky="ew")

        for i, fr in enumerate(FRACOES_RAPIDAS):
            b = ttk.Button(frame_rapido, text=fr, command=lambda f=fr: self.converter_fracao_para_mm(f))
            b.grid(row=i // 3, column=i % 3, sticky="ew", padx=4, pady=4)

        for c in range(3):
            frame_rapido.columnconfigure(c, weight=1)

        for c in range(3):
            card.columnconfigure(c, weight=1)

        self.bind("<Return>", lambda _event: self.converter())

    def _centralizar_janela(self, largura, altura):
        self.update_idletasks()
        largura_tela = self.winfo_screenwidth()
        altura_tela = self.winfo_screenheight()
        x = (largura_tela // 2) - (largura // 2)
        y = (altura_tela // 2) - (altura // 2)
        self.geometry(f"{largura}x{altura}+{x}+{y}")

    def _parse_numero(self, valor_texto):
        valor_texto = valor_texto.strip().replace(",", ".")
        if not valor_texto:
            raise ValueError("Informe um valor para converter.")
        return float(valor_texto)

    def converter(self):
        try:
            valor = self._parse_numero(self.valor_var.get())
            origem = UNIDADES[self.origem_var.get()]
            destino = UNIDADES[self.destino_var.get()]

            valor_mm = valor * PARA_MM[origem]
            resultado = valor_mm / PARA_MM[destino]

            self.resultado_var.set(f"Resultado: {resultado:.4f} {destino}")
        except ValueError as exc:
            messagebox.showerror("Entrada inválida", str(exc) if str(exc) else "Digite um número válido.")
        except Exception:
            messagebox.showerror("Erro", "Não foi possível converter. Verifique os dados informados.")

    def converter_fracao_para_mm(self, fracao):
        if fracao == '1"':
            polegadas = 1.0
        else:
            num, den = fracao.split("/")
            polegadas = float(num) / float(den)

        mm = polegadas * 25.4
        self.origem_var.set("Polegada")
        self.destino_var.set("Milímetro")
        self.valor_var.set(str(polegadas).replace(".", ","))
        self.resultado_var.set(f"Resultado: {mm:.4f} mm")

    def limpar(self):
        self.valor_var.set("")
        self.origem_var.set("Polegada")
        self.destino_var.set("Milímetro")
        self.resultado_var.set("Resultado: -")


if __name__ == "__main__":
    app = ConversorMedidasApp()
    app.mainloop()
