# PlantaViva

PlantaViva é uma demonstração web de navegação indoor para shoppings e outros estabelecimentos. O projeto apresenta rotas acessíveis entre lojas e pisos, sem beacons, GPS ou rastreamento contínuo do visitante.

A versão disponível neste repositório é uma prova de conceito front-end estática. Ela permite experimentar o cálculo de rotas em um "Mini Shopping", visualizar mapas 2D e uma maquete 3D, simular bloqueios operacionais e gerar um resumo técnico de orçamento.

> **Importante:** os dados de lojas, ambientes e resultados são demonstrativos. Este repositório não deve ser usado como serviço de navegação real sem uma implantação, validação física e levantamento técnico do local.

## Visão geral

O visitante informa uma origem, obtida em uma simulação de leitura de QR Code, escolhe um destino e recebe uma rota calculada no navegador. Quando necessário, o sistema pode excluir escadas da rota e orientar o uso de acessos verticais, como elevadores.

Um painel de demonstração permite que o operador simule mudanças no ambiente, como:

- interditar a escada rolante;
- interditar o elevador;
- fechar o Café Central;
- colocar a Loja Moda 02 em manutenção;
- registrar motivos das alterações;
- restaurar alterações anteriores;
- acompanhar o status da atualização do mapa.

## Principais recursos

- Navegação entre origem e destino em dois pisos;
- cálculo de rota com o algoritmo de Dijkstra;
- opção de rota sem escadas;
- instruções textuais passo a passo;
- mapa 2D em SVG;
- maquete 3D baseada em Three.js;
- fallback automático para o mapa 2D;
- simulação de leitura de QR Code;
- simulação de navegação e confirmação de chegada;
- painel de operador com histórico local de alterações;
- indicação de lojas indisponíveis;
- recálculo da rota após alterações operacionais;
- menu responsivo para dispositivos móveis;
- páginas institucionais sobre privacidade e acessibilidade;
- formulário local para estimativa inicial de orçamento;
- suporte a modo de movimento reduzido;
- controles 3D acessíveis pelo teclado.

## Demonstração

Abra `index.html` em um navegador ou publique o diretório em um serviço de hospedagem estática.

Para testar a aplicação:

1. Acesse `demonstracao.html`.
2. Selecione uma origem no campo **Onde estou**.
3. Selecione uma loja no campo **Para onde vou**.
4. Opcionalmente, ative **Rota sem escadas**.
5. Use **Próximo passo** ou **Iniciar navegação**.
6. Abra **Vista 3D inclinada** para visualizar a maquete 3D.
7. Use o painel do operador para simular interdições e verificar o recálculo da rota.

O diretório inclui outras páginas:

- `como-funciona.html`: funcionamento, arquitetura e comparação com outras soluções;
- `demonstracao.html`: simulador 2D e 3D;
- `acessibilidade-privacidade.html`: princípios de acessibilidade e privacidade;
- `planos.html`: opções comerciais do projeto;
- `orcamento.html`: gerador de resumo técnico;
- `contato.html`: canais de contato;
- `faq.html`: perguntas frequentes;
- `privacidade.html`: política provisória do site;
- `transparencia.html`: limites técnicos e itens pendentes de validação.

## Tecnologias

### Atual implementação

- HTML5 semântico;
- CSS responsivo;
- JavaScript puro no navegador;
- SVG para mapas 2D;
- Three.js r128 para a maquete 3D;
- Google Fonts: IBM Plex Sans e IBM Plex Mono.

### Arquitetura descrita para uma implantação completa

- FastAPI e SQLAlchemy;
- SQLite para demonstração;
- MySQL para produção;
- painel administrativo em React e Vite;
- aplicativo visitante em Expo;
- Three.js e React Three Fiber;
- Blender para modelagem e exportação GLB com Draco;
- API baseada em grafo e algoritmo de Dijkstra.

> As tecnologias da arquitetura completa não estão totalmente implementadas neste repositório. A demonstração atual roda principalmente em HTML, CSS e JavaScript sem backend.

## Estrutura do projeto

```text
.
├── index.html
├── como-funciona.html
├── demonstracao.html
├── acessibilidade-privacidade.html
├── planos.html
├── orcamento.html
├── contato.html
├── faq.html
├── privacidade.html
├── transparencia.html
├── assets/
│   ├── css/
│   │   └── styles.css
│   └── js/
│       ├── app.js
│       ├── simulador.js
│       └── orcamento.js
└── README.md
```

Também existe um arquivo HTML legado chamado `Navegação Indoor para shoppings_ QR, rota sem escadas e painel auditável.html`, que não é a página principal recomendada.

## Como executar localmente

O projeto não possui etapa de compilação ou dependências Node.js obrigatórias.

### Opção 1: abrir diretamente

Abra `index.html` no navegador. Algumas funcionalidades 3D podem depender de permissões do navegador ou de acesso à internet.

### Opção 2: servir com um servidor local

Na raiz do projeto, execute um dos comandos abaixo:

```bash
# Python 3
python -m http.server 5500
```

```bash
# Node.js, caso o npx esteja disponível
npx serve .
```

Depois, acesse `http://localhost:5500` ou a URL exibida pelo servidor.

O servidor estático é recomendado para evitar problemas de segurança e carregamento de módulos em navegadores modernos.

## Como o simulador funciona

### Grafo do ambiente

O arquivo `assets/js/simulador.js` define os pontos navegáveis do Mini Shopping: entradas, corredores, lojas, banheiros, escadas e elevador.

Cada conexão possui:

- nós de origem e destino;
- peso aproximado em metros;
- indicação de acessibilidade;
- direção;
- tipo de conexão, como horizontal, escada ou elevador.

### Cálculo da rota

O simulador executa uma busca de caminho mínimo no grafo. A opção **Rota sem escadas**:

- bloqueia conexões que usam escada;
- permite somente conexões marcadas como acessíveis;
- mantém o elevador como alternativa vertical.

Se não houver caminho válido, o sistema informa que a rota não está disponível.

### Atualizações operacionais

Ao simular uma alteração operacional:

1. o usuário informa um motivo;
2. o estado é atualizado no histórico da sessão;
3. aparece um estado de sincronização temporário;
4. após cerca de dois segundos, o mapa é atualizado;
5. a rota ativa é recalculada;
6. a alteração pode ser restaurada, respeitando conflitos posteriores.

Essas alterações permanecem apenas na memória da página. Ao recarregar, o estado volta ao padrão.

### Visualização 3D

A biblioteca Three.js é carregada sob demanda por CDN. A cena é criada no navegador e oferece:

- plantas do térreo e mezanino;
- representação de lojas e acessos;
- escada rolante;
- elevador;
- marcador da posição simulada;
- rota colorida;
- movimento de orientação da câmera;
- aproximação e zoom;
- controles por mouse, toque e teclado.

Se o navegador não tiver WebGL, estiver offline ou bloquear a biblioteca remota, o sistema retorna automaticamente para a visualização 2D.

## Gerador de orçamento

A página `orcamento.html` utiliza os dados preenchidos pelo usuário para sugerir:

- Essencial 2D;
- Pro com maquete 3D;
- Enterprise ou plano equivalente.

A estimativa inicial de QR Codes considera:

```text
entradas + pisos × (1 + tipos de acesso vertical)
```

Os dados são processados somente no navegador nesta versão. Nenhum formulário envia informações ou realiza uma cobrança atualmente.

## Privacidade e rastreamento

Nesta demonstração:

- não há cookies de rastreamento;
- não há analytics configurado;
- não há pixels configurados;
- não há armazenamento no localStorage;
- o orçamento não é enviado a um servidor;
- a posição é simulada localmente;
- o usuário não é rastreado continuamente.

Observações importantes:

- a página carrega fontes do Google Fonts e, antes da publicação, esse recurso pode revelar o IP do visitante ao Google;
- os textos de privacidade são provisórios e precisam de revisão jurídica;
- o WhatsApp e o e-mail são links externos;
- a página não é uma declaração final de conformidade com a LGPD.

## Acessibilidade

O projeto busca implementar práticas compatíveis com WCAG 2.2 AA, incluindo:

- navegação por teclado;
- atributos ARIA;
- status anunciado por região live;
- foco em elementos de diálogo e resultado;
- formulários com validação textual;
- menu responsivo acessível;
- opção de movimento reduzido;
- instruções textuais além das representações visuais;
- controles 3D com rótulo e suporte a teclado.

Os valores apresentados no site, como **18/18 verificações automatizadas do axe** e **112 testes de API**, são dados de validação documental da demonstração e devem ser mantidos com evidências antes de serem apresentados em produção.

A opção de rota sem escadas não certifica que o estabelecimento inteiro atende às normas de acessibilidade. A validação física continua necessária.

## Transparência e limites conhecidos

O repositório atual possui limitações que devem ser avaliadas antes de uma implantação real:

- não inclui backend em produção;
- não usa QR físico real nesta demonstração;
- não mede localização por GPS ou sensores;
- não realiza testes com TalkBack ou VoiceOver em aparelhos físicos;
- não executa homologação local completa de MySQL;
- não possui hospedagem ou domínio definidos;
- não possui chaves individuais por administrador;
- não possui papéis granulares no painel;
- não inclui migrações com ferramenta como Alembic;
- precisa atualizar e auditar dependências;
- pode depender de CDN externo para fontes e Three.js;
- os dados comerciais e marcas do protótipo são fictícios.

Os itens pendentes devem ser fechados durante o levantamento técnico e o ensaio físico no estabelecimento.

## Implantação sugerida

Uma implantação real poderia seguir estas etapas:

1. Levantamento das plantas e acessos verticais.
2. Definição das lojas, pisos e entradas.
3. Montagem de um grafo versionado.
4. Homologação da API de rotas.
5. Geração e posicionamento dos QR Codes físicos.
6. Validação da leitura dos QR Codes no local.
7. Teste de caminhamento das rotas.
8. Modelagem da maquete 3D.
9. Configuração de hospedagem e banco de dados.
10. Configuração de chaves de operador.
11. Testes em dispositivos Android e iOS.
12. Testes de acessibilidade, segurança e privacidade.
13. Publicação e treinamento da equipe.

## Publicação no GitHub Pages

Este projeto pode ser publicado como site estático:

1. Crie ou acesse um repositório no GitHub.
2. Envie todos os arquivos da raiz do projeto.
3. Abra **Settings** no repositório.
4. Entre em **Pages**.
5. Em **Build and deployment**, selecione **Deploy from a branch**.
6. Escolha a branch principal e a pasta `/ (root)`.
7. Salve e aguarde a publicação.

A URL será exibida na própria página de GitHub Pages.

Antes da publicação pública, substitua os campos entre colchetes da política de privacidade e revise os contatos, dados jurídicos e textos comerciais.

## Personalização

### Estilos

As variáveis visuais e regras gerais ficam em:

```text
assets/css/styles.css
```

### Menu principal

As regras do menu ficam em:

```text
assets/js/app.js
```

### Grafo e simulador

Os nós, arestas, estados operacionais e controles 3D ficam em:

```text
assets/js/simulador.js
```

### Gerador de orçamento

As regras de validação e estimativa ficam em:

```text
assets/js/orcamento.js
```

## Segurança

O repositório não representa atualmente uma implantação segura para dados reais. Antes de abrir para o público:

- remova dependências vulneráveis;
- hospede fontes localmente;
- configure HTTPS;
- implemente autenticação administrativa;
- use chaves individuais para operadores;
- registre auditoria no servidor;
- valide entradas no backend;
- configure backups e migrações;
- realize testes de penetração;
- revise a política de privacidade com responsável jurídico;
- defina retenção e finalidade dos dados.

## Contribuindo

Contribuições podem incluir:

- melhorias de acessibilidade;
- testes automatizados;
- responsividade;
- tratamento de falhas de rede;
- tradução;
- melhorias no simulador;
- documentação de implantação;
- backend de demonstração;
- integração com dados reais de plantas.

Ao contribuir, evite inserir dados pessoais, plantas confidenciais ou credenciais no repositório.

## Licença

A licença deste projeto ainda não foi definida. Adicione um arquivo `LICENSE` antes de divulgar ou reutilizar o código publicamente.

## Contato

- E-mail: `comercial@plantaviva.com.br`
- WhatsApp: `https://wa.me/5511994140706`

Os dados de contato e identificação da empresa devem ser confirmados antes da publicação oficial.
