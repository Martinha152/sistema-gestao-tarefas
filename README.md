# Sistema de Gestão de Tarefas

## Descrição do projeto
Este projeto foi desenvolvido como atividade acadêmica da disciplina de DevOps, com o objetivo de praticar o controle de versão e o trabalho colaborativo utilizando Git e GitHub.

A aplicação apresenta uma interface web simples com telas de login e cadastro de usuários. As funcionalidades atuais são demonstrativas e não utilizam autenticação real ou banco de dados.

## Tecnologias utilizadas
- HTML: estrutura das páginas.
- CSS: estilização e aparência visual.
- JavaScript: interatividade e comportamento dos formulários.
- Git: controle de versões do projeto.
- GitHub: colaboração e gerenciamento do código.

## Organização do projeto
- index.html: estrutura das telas.
- style.css: estilos visuais.
- script.js: funcionalidades em JavaScript.

## Trabalho colaborativo
O desenvolvimento é organizado em branches individuais. As contribuições são registradas por commits e encaminhadas por Pull Requests para revisão e aprovação antes da integração à branch principal.

## Finalidade acadêmica
Projeto elaborado para a Atividade 01 de DevOps — Controle de Versão.

## Atividade 2: Testes e Docker
Esta seção documenta os testes automatizados e a conteinerização do **Sistema de Gestão de Tarefas** (CESMAC – Pós-graduação em Engenharia de Software, disciplina *Práticas e Tecnologias DevOps*).

## Testes implementados
As funções auxiliares ficam em "script.js" e são executadas com "node:test" e "jsdom" ("npm test"):
**Testes unitários (5 testes - "tests/unit.test.js"):
1. Validação de e-mail válido;
2. Validação de e-mail inválido;
3. Validação de cadastro com dados completos e válidos;
4. Validação de cadastro bloqueando nome curto e senha com menos de 6 caracteres; e
5. Autenticação de usuário verificando credenciais válidas e inválidas.
**Testes funcionais/de integração (3 testes - "tests/functional.test.js"):
1. Alternância da tela de Login para Cadastro ("#login-form" oculto e "#cadastro-form" visível);
2. Retorno da tela de Cadastro para Login; e
3. Envio válido do formulário de Cadastro com exibição da mensagem de sucesso e retorno para a tela de Login.

## Conteinerização e orquestração (Dockerfile e docker-compose.yml):
O Dockerfile contém as instruções necessárias para montar os ambientes de execução e testes do projeto. Possui dois estágios, o primeiro é utilizado para executar os testes, enquanto o segundo é responsável por disponibilizar a aplicação.

•	Estágio test-runner: nessa primeira etapa, é utilizada uma imagem com Node.js 22, que serve para instalar as dependências do projeto e executar os testes unitários e funcionais;
•	WORKDIR /app: define a pasta principal onde os arquivos do projeto serão armazenados e executados dentro do contêiner;
•	COPY package.json ./ e RUN npm ci:* copia os arquivos responsáveis pelas dependências do projeto e realiza a instalação dos pacotes necessários para seu funcionamento;
•	COPY . . e RUN npm test: copia os demais arquivos do projeto para o contêiner e executa os testes automatizados. Caso algum teste apresente erro, o processo de construção é interrompido;
•	Estágio runtime: nessa segunda etapa, é utilizada uma imagem do Nginx, responsável por disponibilizar o sistema no navegador. Essa etapa é separada da anterior para que o ambiente final não precise incluir as ferramentas utilizadas nos testes;
•	WORKDIR /usr/share/nginx/html e COPY index.html cadastro.html style.css script.js ./: define a pasta onde o Nginx disponibiliza os arquivos e copia para ela as páginas HTML, o arquivo de estilos CSS e o código JavaScript da aplicação; e
•	EXPOSE 80 e CMD ["nginx", "-g", "daemon off;"]: indica que a aplicação utiliza a porta 80 para acesso HTTP e inicia o servidor Nginx, mantendo-o em execução dentro do contêiner.

O Docker Compose irá organizar os serviços e facilitar a inicialização dos contêineres. Docker Compose foi utilizado para organizar a execução do projeto em dois serviços: um para disponibilizar a aplicação no navegador e outro para executar os testes automatizados. Assim, cada serviço possui uma função específica dentro do projeto.

•	services.app: define o serviço da aplicação web, construindo o estágio runtime do Dockerfile no contexto atual (.);
•	container_name: sistema-gestao-tarefas-app e ports: ["8080:80"]: nomeia o contêiner e mapeia a porta 8080 da máquina hospedeira para a porta 80 do Nginx no contêiner;
•	restart: unless-stopped: garante que o contêiner da aplicação seja reiniciado automaticamente em caso de falha, exceto se parado manualmente; e
•	services.tests: define o serviço dedicado à execução dos testes, apontando para o estágio test-runner e executando npm test em um ambiente isolado.

## Comandos de execução:
```bash
# Rodar os testes localmente
npm test

# Construir as imagens e executar o serviço de testes
docker compose up --build tests

# Subir a aplicação web em segundo plano (porta http://localhost:8080)
docker compose up -d app

# Verificar o status dos contêineres
docker compose ps

# Acompanhar os logs da aplicação
docker compose logs -f app

# Parar e remover os contêineres e a rede criada
docker compose down
```









