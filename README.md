# 🎧 Leitor de MP3 com Legendas SRT

Uma aplicação web completa para reproduzir arquivos MP3 com legendas SRT sincronizadas, permitindo tradução interativa e gerenciamento de vocabulário para aprendizado de idiomas.

## ✨ Funcionalidades

### 📁 Carregamento de Arquivos

- **Upload de MP3**: Suporte para arquivos MP3, WAV e M4A
- **Upload de SRT**: Parser completo de arquivos de legendas SRT
- **Drag & Drop**: Interface intuitiva para arrastar e soltar arquivos
- **Validação**: Verificação automática da integridade dos arquivos

### 🎵 Player de Áudio

- **Controles Completos**: Play/pause, avanço/retrocesso de 10s
- **Velocidade Variável**: Controle de velocidade (0.5x a 2x)
- **Timeline Integrada**: Navegação rápida pelo áudio
- **Informações do Arquivo**: Exibição do nome e duração

### 📝 Sistema de Legendas

- **Sincronização Automática**: Legendas sincronizadas com o áudio
- **Navegação por Clique**: Clique na legenda para pular para o momento
- **Destacamento Visual**: Legenda atual destacada em tempo real
- **Controle de Fonte**: Ajuste do tamanho da fonte
- **Rolagem Automática**: Acompanha a legenda atual

### 🌐 Tradução Interativa

- **Seleção de Texto**: Selecione qualquer palavra ou frase
- **Tradução Instantânea**: API de tradução integrada
- **Múltiplos Idiomas**: Suporte para detecção automática e vários idiomas
- **Síntese de Voz**: Pronúncia do texto selecionado
- **Interface Modal**: Painel dedicado para tradução

### 📚 Gerenciamento de Vocabulário

- **Salvamento Automático**: Salve traduções no vocabulário pessoal
- **Busca Inteligente**: Pesquise por palavra original ou tradução
- **Exportação CSV**: Exporte seu vocabulário para planilhas
- **Organização por Data**: Histórico de quando cada item foi adicionado
- **Armazenamento Local**: Dados salvos no navegador

### 🎯 Recursos Adicionais

- **Menu Contextual**: Ações rápidas ao selecionar texto
- **Notificações**: Feedback visual para ações do usuário
- **Design Responsivo**: Funciona em desktop, tablet e mobile
- **Modo Escuro**: Interface otimizada para diferentes ambientes
- **Atalhos de Teclado**: Navegação rápida via teclado

## 🚀 Como Usar

### 1. Preparação dos Arquivos

- Tenha um arquivo MP3 e seu arquivo SRT correspondente
- Certifique-se de que as legendas estão sincronizadas com o áudio

### 2. Carregamento

1. Abra o arquivo `index.html` no seu navegador
2. Clique ou arraste o arquivo MP3 para a área "Carregar Arquivo MP3"
3. Clique ou arraste o arquivo SRT para a área "Carregar Arquivo SRT"

### 3. Reprodução e Estudo

1. Use os controles do player para reproduzir o áudio
2. Acompanhe as legendas sincronizadas
3. Selecione palavras ou frases para traduzir
4. Salve itens importantes no seu vocabulário

### 4. Gerenciamento do Vocabulário

1. Acesse a seção "Meu Vocabulário" na parte inferior
2. Use a busca para encontrar itens específicos
3. Exporte seu vocabulário quando necessário
4. Gerencie itens removendo aqueles não mais necessários

## 🛠️ Tecnologias Utilizadas

- **HTML5**: Estrutura semântica e elementos de áudio
- **CSS3**: Design moderno com Grid, Flexbox e animações
- **JavaScript (ES6+)**: Lógica da aplicação e manipulação do DOM
- **Web APIs**:
  - File API para manipulação de arquivos
  - Web Audio API para controle avançado de áudio
  - Speech Synthesis API para síntese de voz
  - Local Storage para persistência de dados
- **MyMemory Translation API**: Serviço de tradução gratuito

## 📋 Estrutura do Projeto

```
leitor-mp3-srt/
├── index.html          # Página principal
├── styles.css          # Estilos e design responsivo
├── script.js           # Lógica da aplicação
├── README.md           # Documentação
└── .github/
    └── copilot-instructions.md  # Instruções para desenvolvimento
```

## 🌐 Idiomas Suportados

A aplicação suporta tradução para os seguintes idiomas:

- **Português** (idioma de destino padrão)
- **Inglês** (English)
- **Espanhol** (Español)
- **Francês** (Français)
- **Alemão** (Deutsch)
- **Italiano** (Italiano)
- **Japonês** (日本語)
- **Coreano** (한국어)
- **Chinês** (中文)

## ⚙️ Requisitos do Sistema

- **Navegador Moderno**: Chrome 60+, Firefox 55+, Safari 12+, Edge 79+
- **JavaScript Habilitado**: Necessário para todas as funcionalidades
- **Conexão com Internet**: Apenas para tradução (funciona offline para reprodução)
- **Suporte a HTML5 Audio**: Para reprodução de arquivos de áudio

## 🔧 Instalação e Execução

### Método 1: Servidor Local Simples

```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000

# Node.js (se tiver npx instalado)
npx serve .

# Acesse: http://localhost:8000
```

### Método 2: Extensão do VS Code

1. Instale a extensão "Live Server"
2. Clique com botão direito em `index.html`
3. Selecione "Open with Live Server"

### Método 3: Abertura Direta

- Simplesmente abra `index.html` diretamente no navegador
- ⚠️ Algumas funcionalidades podem ter limitações devido às políticas CORS

## 📱 Responsividade

A aplicação é totalmente responsiva e otimizada para:

- **Desktop**: Experiência completa com todas as funcionalidades
- **Tablet**: Layout adaptado para toque, controles otimizados
- **Mobile**: Interface compacta, navegação por gestos

## 🎨 Personalização

### Temas e Cores

- Modifique as variáveis CSS em `styles.css` para personalizar cores
- Gradiente principal: `#667eea` → `#764ba2`
- Cores de destaque: `#4caf50` (sucesso), `#ff5722` (ação)

### Funcionalidades Adicionais

O código está estruturado para fácil extensão:

- Adicione novos provedores de tradução em `translateText()`
- Implemente novos formatos de legenda modificando `parseSRT()`
- Adicione novos controles de áudio na seção player

## 🐛 Solução de Problemas

### Arquivo SRT não carrega

- Verifique se o arquivo está no formato SRT padrão
- Certifique-se de que a codificação é UTF-8
- Validate timestamps no formato: `00:00:00,000 --> 00:00:00,000`

### Tradução não funciona

- Verifique sua conexão com a internet
- Tente selecionar novamente o texto
- Alguns textos muito longos podem falhar na tradução

### Áudio não reproduz

- Confirme se o arquivo está em formato suportado (MP3, WAV, M4A)
- Verifique se o navegador suporta o codec do arquivo
- Teste com um arquivo diferente

### Vocabulário perdido

- O vocabulário é salvo no Local Storage do navegador
- Não limpe os dados do site no navegador
- Faça backup exportando regularmente

## 🤝 Contribuição

Contribuições são bem-vindas! Para contribuir:

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/nova-funcionalidade`)
3. Commit suas mudanças (`git commit -am 'Adiciona nova funcionalidade'`)
4. Push para a branch (`git push origin feature/nova-funcionalidade`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

## 🙏 Agradecimentos

- **MyMemory Translation API** - Serviço de tradução gratuito
- **Google Fonts** - Fonte Inter utilizada na interface
- **Comunidade Web** - Pelas APIs web que tornam este projeto possível

## 📞 Suporte

Para dúvidas, sugestões ou problemas:

- Abra uma issue no repositório
- Verifique a documentação acima
- Consulte os comentários no código fonte

---

Desenvolvido com ❤️ para facilitar o aprendizado de idiomas através de conteúdo audiovisual.
