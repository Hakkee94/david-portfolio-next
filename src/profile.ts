import { pair as t, profileSchema, supplementSchema } from './model.ts';
export const profile = profileSchema.parse({
  name: t('Давид Агасян', 'David A.'),
  city: t('Москва', 'Moscow'),
  role: t('Разработчик AI-интеграций', 'AI Integration Developer'),
  lead: t(
    'Делаю интерфейсы на React и TypeScript. В личных AI-проектах связываю модели с документами и API, чтобы ответы можно было проверить.',
    'I build interfaces with React and TypeScript. In my own AI projects, I connect models to documents and APIs so people can verify the answers.',
  ),
  commercial: t(
    'Фронтенд для Яндекса · Yango в 11 странах',
    'Yandex project · Yango pages in 11 markets',
  ),
  background: t(
    'В проекте Яндекса я работал над локальными страницами Yango для 11 стран. Верстал и обновлял адаптивные страницы, настраивал веб-аналитику, метатеги, микроразметку и ссылки Adjust. После публикации проверял, как всё работает.',
    'On a Yandex project, I worked on Yango’s local web pages for 11 countries. I built and maintained responsive layouts, set up web analytics, metadata, structured markup and Adjust links, then checked the pages after release.',
  ),
  practice: t(
    'В AI-проектах я начинаю с конкретной проверки. Например, в RAG Chat спросил, во сколько закрывается кухня, открыл источник и сверил время: 19:00. Важна именно эта строка документа, а не уверенный тон ответа.',
    'I start an AI project with something I can verify. In RAG Chat, I asked when the kitchen closes, opened the source and checked the time: 19:00. That line in the document matters more than a confident answer.',
  ),
  mail: 'agasyandavid94@gmail.com',
  github: 'https://github.com/Hakkee94',
  skills: [
    {
      label: t('Поиск по документам и оценка ответов', 'Document retrieval and answer evaluation'),
      id: 'rag-chat',
    },
    {
      label: t('Согласование действий и защита от дублей', 'Human review and duplicate handling'),
      id: 'n8n-ultimate',
    },
    {
      label: t('React-интерфейсы и интеграция API', 'React interfaces and API integration'),
      id: 'telegram-chat',
    },
  ],
  questions: [
    {
      q: t('Что из этого было коммерческой работой?', 'Which work was commercial?'),
      a: t(
        'Страницы Yango: HTML, CSS, JavaScript, локализация, SEO и аналитика. RAG Chat и n8n Ultimate я показываю как личные проекты. Telegram Chat был тестовым заданием.',
        'My commercial work was on Yango pages: HTML, CSS, JavaScript, localization, SEO and analytics. RAG Chat and n8n Ultimate are portfolio projects. Telegram Chat was a take-home assignment.',
      ),
    },
    {
      q: t('Что вы делаете сами, а что поручаете AI?', 'How do you work with coding assistants?'),
      a: t(
        'Я ставлю задачу, выбираю сценарий и сверяю результат с исходными данными. Для реализации и отладки использую Codex и Z-Code. Новую ветку RAG и локальные процессы n8n собрал и тестировал AI-агент по моему заданию. В кейсах я отделяю эти прогоны от своих проверок.',
        'I set the goal, choose the scenario and compare the result with the input. I use Codex and Z-Code to implement and debug. A coding agent built and tested the separate RAG audit branch and local n8n workflows to my brief. I distinguish those runs from my own checks.',
      ),
    },
    {
      q: t('Можно ли посмотреть проекты без ключей?', 'Can I explore the work without API keys?'),
      a: t(
        'Да. На каждой странице есть интерактивный пример на готовых данных. Публичное демо Telegram Chat работает с вымышленной перепиской. Для запуска настоящей модели в RAG Chat нужен отдельный провайдер.',
        'Yes. Each case includes a small interaction using fixed data. The public Telegram Chat demo uses a fictional conversation. Generating new answers in RAG Chat requires a separate model provider.',
      ),
    },
    {
      q: t('Какие задачи вам интересны?', 'What kind of work are you looking for?'),
      a: t(
        'Интеграции AI в рабочие инструменты: поиск по базе знаний, обработка входящих обращений, интерфейсы для операторов. Мне интересна связка интерфейса и API, включая ошибки и ручную проверку сложных случаев.',
        'I’m interested in AI integration for internal tools: knowledge search, incoming requests and operator interfaces. I like working at the boundary between the UI and the API, including error handling and escalation to human review.',
      ),
    },
  ],
});
export const supplements = supplementSchema.parse([
  {
    name: 'RAG Agent',
    url: 'https://github.com/Hakkee94/rag-agent',
    flow: t(
      'Вопрос → FastAPI → модель → инструмент → модель',
      'Question → FastAPI → model → tool → model',
    ),
    description: t(
      'В Python-версии модель сама решает, вызвать ли поиск или список документов. Цикл ограничен. По SSE приходят события вызова, результат инструмента и итоговый ответ, а не отдельные токены текста.',
      'A Python service lets the model decide whether to search or list documents. The tool loop has a step limit. SSE exposes calls, tool results and the final answer rather than individual tokens.',
    ),
    limits: t(
      '91 тест с изолированными зависимостями. Для поиска нужен заранее собранный JSON-индекс. Отдельного интерфейса нет.',
      '91 tests with isolated dependencies. Retrieval needs a prebuilt JSON index. No standalone UI.',
    ),
  },
  {
    name: 'RAG MCP',
    url: 'https://github.com/Hakkee94/rag-mcp',
    flow: t(
      'MCP-клиент → stdio → поиск → выдержки → клиент',
      'MCP client → stdio → retrieval → passages → client',
    ),
    description: t(
      'Локальный сервер TypeScript даёт клиенту два инструмента: search_knowledge_base и list_documents. Первый возвращает выдержки, второй перечисляет файлы. Ответ формирует клиентская модель.',
      'A local TypeScript server exposes two tools: search_knowledge_base returns matching passages and list_documents lists the files. The host model writes the answer.',
    ),
    limits: t(
      '13 тестов ядра. Индекс читается при старте: после изменения файла процесс нужно перезапустить.',
      '13 core tests. The index loads at startup, so the process must restart to pick up changes.',
    ),
  },
]);
