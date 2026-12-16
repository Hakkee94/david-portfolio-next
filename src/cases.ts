import { caseSchema, pair as t, stage } from './model.ts';
import { profile } from './profile.ts';
export const projects = caseSchema.parse([
  {
    id: 'rag-chat',
    title: 'RAG Chat',
    topic: t('Поиск по документам', 'Document retrieval'),
    headline: t('Откуда взялся ответ?', 'Where did the answer come from?'),
    summary: t(
      'Чат ищет фрагменты в загруженных документах. По ссылке в ответе можно открыть нужный абзац и проверить, что в нём написано.',
      'A chat searches uploaded documents. Select a citation in the answer to open the matching passage and check the wording.',
    ),
    proof: t(
      'В ветке audit/portfolio исправлена нумерация: [1] теперь открывает первый фрагмент, а не второй.',
      'The audit/portfolio branch fixes a citation offset: [1] now opens the first passage instead of the second.',
    ),
    outcome: t(
      'На Linux с CPU заново проиндексировали семь демонстрационных документов. Из 15 вопросов на два в них не было ответа. Для остальных 13 сравнили выдачу MiniLM и ответы Qwen2.5 1.5B Instruct. Без требования к метке верных законченных ответов было 10.',
      'Seven sample documents were reindexed on a Linux CPU. Two of 15 questions had no answer in the corpus. The 13 answerable ones were used to compare MiniLM retrieval with Qwen2.5 1.5B Instruct answers. Ten were correct and complete without requiring a citation.',
    ),
    challenge: t(
      'Индекс массива начинается с нуля, метки в тексте с единицы. В исходной версии клик сдвигал выбор на один фрагмент. В ветке audit/portfolio поиск и генерация по-прежнему раздельны, но контекст и список источников теперь собираются вместе. При обрыве потока пользователь видит, что ответ не завершён.',
      'The array is zero-based, but citations start at one. The baseline selected the next passage. In the audit/portfolio branch, retrieval and generation remain separate, but the context and citation list are assembled together. An interrupted stream is visibly incomplete.',
    ),
    limits: t(
      'Этот тест не измеряет общее качество системы. Для вопроса о кухне в этом прогоне модель верно назвала время без метки. База общая для процесса, истории диалога в запросе нет. Доверять сервису документы разных пользователей без изоляции нельзя.',
      'This small test does not measure overall system quality. In that run, the model got the kitchen time right without citing a source. The process shares one index and sends no chat history. Multi-user documents would need isolation.',
    ),
    caption: t(
      'Ветка audit/portfolio. В интерфейсе воспроизведён сохранённый ответ модели про 120 символов. Ссылка [1] раскрыта.',
      'Audit branch, Russian UI. Replay of a saved model response about a 120-character overlap, with citation [1] expanded.',
    ),
    alt: t(
      'RAG Chat: вопрос о перекрытии фрагментов, ответ и открытая выдержка из шпаргалки.',
      'RAG Chat showing the overlap question, the answer and an expanded source passage.',
    ),
    stack: 'Next.js · React · TypeScript · SSE',
    revision: '221c768 → 494dd8a',
    status: t(
      'Личный проект · в демо готовые ответы, без вызова модели',
      'Personal project · fixed examples, no live model',
    ),
    demoTitle: t('Что подтверждает ссылка?', 'What does the citation support?'),
    scenario: 'citation',
    stages: [
      stage(
        t('Документ', 'Document'),
        t(
          'Текстовый файл попадает в /api/index. Разбиение ориентируется на 600 символов с перекрытием до 120. Для каждого фрагмента строится вектор.',
          'The text file goes to /api/index. Chunks target 600 characters with up to 120 characters of overlap. Each chunk gets an embedding.',
        ),
        'lib/rag/chunk.ts',
      ),
      stage(
        t('Вопрос', 'Question'),
        t(
          'Сервер /api/chat проверяет вопрос и получает его вектор. Без документов запрос останавливается со статусом 409.',
          'The /api/chat route validates the current question and embeds it. An empty index returns 409.',
        ),
        'app/api/chat/route.ts',
      ),
      stage(
        t('Поиск', 'Retrieval'),
        t(
          'Косинусная близость определяет пять ближайших фрагментов. Это сходство с вопросом, а не вероятность правильного ответа.',
          'Cosine similarity ranks the five nearest passages. Similarity to the question is not the probability of a correct answer.',
        ),
        'lib/rag/store.ts',
      ),
      stage(
        t('Контекст', 'Context'),
        t(
          'В ветке audit/portfolio сервер вместе нумерует фрагменты для модели и ссылки для интерфейса. Бюджет контекста: 6 000 символов.',
          'On the audit/portfolio branch, the server numbers context and UI sources together within a 6,000-character budget.',
        ),
        'lib/rag/retrieval.ts',
      ),
      stage(
        t('Модель', 'Model'),
        t(
          'В запрос к модели входят текст вопроса, инструкция и контекст. Сначала интерфейс получает источники, затем поток текста через SSE.',
          'The prompt includes the question, instructions and context. The UI receives sources first, then text deltas over SSE.',
        ),
        'lib/rag/llm.ts',
      ),
      stage(
        t('Проверка', 'Check'),
        t(
          'Нажатие на [n] раскрывает элемент n−1. Несуществующую ссылку интерфейс помечает как недоступную. Истинность фразы остаётся проверить читателю.',
          'Selecting [n] reveals item n−1. An out-of-range citation is marked unavailable. The reader still has to check the claim.',
        ),
        'lib/rag/citations.ts',
      ),
    ],
    links: [
      { label: t('Открыть демо', 'Open demo'), url: 'https://hakkee94.github.io/rag-chat/' },
      {
        label: t('Код ветки audit/portfolio', 'Audit branch'),
        url: 'https://github.com/Hakkee94/rag-chat/tree/audit/portfolio',
      },
      {
        label: t('Тесты цитат', 'Citation tests'),
        url: 'https://github.com/Hakkee94/rag-chat/blob/audit/portfolio/tests/citations.test.mjs',
      },
      {
        label: t('Видео', 'Video'),
        url: 'https://hakkee94.github.io/portfolio-new/demo.mp4',
      },
    ],
  },
  {
    id: 'n8n-ultimate',
    title: 'n8n Ultimate',
    topic: t('Автоматизация', 'Automation'),
    headline: t('Кто разрешает действие?', 'Who approves the action?'),
    summary: t(
      'Система готовит ответ клиенту. Оператор решает, попадёт ли черновик в очередь. Это один из шести сценариев n8n.',
      'The system drafts a reply to a customer. A reviewer decides whether it enters the queue. This is one of six n8n workflows.',
    ),
    proof: t(
      'Одобрение создаёт одну локальную запись. Повторный клик не создаёт вторую и не отправляет письмо.',
      'Approval creates a single local record. Clicking again neither creates a duplicate nor sends an email.',
    ),
    outcome: t(
      'На Linux прошли 36 модульных тестов и 34 проверки через настоящий webhook n8n 2.49.9 в режиме правил. В отдельном опыте без n8n только один из трёх ответов локальной модели прошёл проверку. Для остальных сработали правила.',
      'On Linux, 36 unit tests passed along with 34 checks through an actual n8n 2.49.9 webhook in rules mode. In a separate model test without n8n, one of three outputs passed validation. The other two used fallback rules.',
    ),
    challenge: t(
      'Что делать, если обработчик уже собрал результат, а по пути обратно соединение оборвалось? Обработчик лишь предлагает результат. Изменения вносит Hub после проверки ответа n8n. Повторный запрос с тем же ключом и теми же данными возвращает существующую попытку.',
      'What if a result is ready but the return request fails? The handler only proposes a result. The Hub writes changes after validating the n8n response. The same key and payload return the original run.',
    ),
    limits: t(
      'Внешняя CRM и почта не подключены. Нужен один процесс Hub на базу. При сбое n8n попытка завершается ошибкой, скрытой подмены движка нет.',
      'No live CRM or mailbox is connected. Each database requires a single Hub process. An n8n outage fails the run rather than silently switching engines.',
    ),
    caption: t(
      'Локальная сборка с n8n и тестовыми данными. Показатели на экране относятся только к демонстрационным запускам.',
      'Local n8n build with test data, Russian UI. The figures on screen describe sample runs only.',
    ),
    alt: t(
      'Кабинет автоматизации n8n Ultimate с демонстрационными задачами.',
      'The n8n Ultimate console showing sample workflows.',
    ),
    stack: 'n8n · Node.js · SQLite · Next.js',
    revision: '48a93fc',
    status: t(
      'Демо на готовых данных · без запуска n8n и отправки писем',
      'Fixed examples · no live n8n instance or email delivery',
    ),
    demoTitle: t('Что будет при двойном нажатии?', 'What happens if you approve twice?'),
    scenario: 'review',
    stages: [
      stage(
        t('Кабинет', 'Console'),
        t(
          'Оператор запускает обработку письма. Интерфейс Next.js отправляет данные в Hub, который фиксирует попытку в SQLite.',
          'An operator starts the email workflow. The Next.js UI submits the payload to the Hub, which reserves a run in SQLite.',
        ),
        'POST /api/runs',
      ),
      stage(
        t('Webhook', 'Webhook'),
        t(
          'Hub подписывает запрос к n8n. Узлы проверяют идентификаторы и входные данные. Для письма прямой путь в исходящие запрещён.',
          'The Hub signs a request to n8n. Nodes validate identifiers and inputs. Email cannot go directly to the outbox.',
        ),
        'workflows/generate.mjs',
      ),
      stage(
        t('Черновик', 'Draft'),
        t(
          'n8n вызывает обработчик Hub. Он подготавливает результат по правилам или проверяет структурированный ответ подключённой модели.',
          'n8n calls the Hub handler. It computes a rules-based draft or validates structured output from a configured model.',
        ),
        'POST /internal/process',
      ),
      stage(
        t('Сверка', 'Validation'),
        t(
          'n8n проверяет форму и условия результата. Hub сравнивает ответ с данными активной попытки и сохраняет черновик в ожидании решения.',
          'n8n checks the result and workflow rules. The Hub compares it with the active run and stores a draft awaiting review.',
        ),
        'server/engine.mjs',
      ),
      stage(
        t('Решение', 'Decision'),
        t(
          'Решение фиксируется отдельно. Уникальный идентификатор попытки защищает локальные исходящие от повторной записи.',
          'Review is a separate transaction. A unique run ID prevents a second entry in the local outbox.',
        ),
        'server/store.mjs',
      ),
    ],
    links: [
      { label: t('Открыть демо', 'Open demo'), url: 'https://hakkee94.github.io/n8n-ultimate/' },
      { label: t('Код на GitHub', 'Code on GitHub'), url: 'https://github.com/Hakkee94/n8n-ultimate' },
      {
        label: t('Как проверяли', 'Test report'),
        url: 'https://github.com/Hakkee94/n8n-ultimate/blob/main/TESTING.md',
      },
    ],
  },
  {
    id: 'telegram-chat',
    title: 'Telegram Chat',
    topic: t('Интерфейс и API', 'Interface and API'),
    headline: t('Сообщение точно дошло?', 'Did the message get through?'),
    summary: t(
      'Веб-клиент на React показывает переписку и статусы доставки. Через GREEN-API можно отправлять и получать текстовые сообщения.',
      'A React web client shows conversations and delivery states. The GREEN-API integration supports sending and receiving text messages.',
    ),
    proof: t(
      'Если после «Прочитано» приходит запоздалое «Доставлено», статус не меняется.',
      'A delayed delivery notice cannot undo a read receipt.',
    ),
    outcome: t(
      'Прошли 24 теста, включая модель сообщений, прокси, прямой транспорт и сводку. В браузере проверены демо-переписка и открытие готовой сводки на двух размерах экрана.',
      '24 tests passed across message state, proxy, direct transport and summaries. A browser check covered the demo conversation and preset summary at two viewport sizes.',
    ),
    challenge: t(
      'Приём сообщения сервисом ещё не означает, что собеседник его прочитал. Обновления сопоставляются с чатом и идентификатором сообщения. Клиент обрабатывает уведомление и только потом подтверждает его получение сервису.',
      'Service acceptance is not a read receipt. Updates are matched to a chat and a message ID. The client handles a notification before acknowledging it to the service.',
    ),
    limits: t(
      'Демо работает на вымышленных сообщениях с готовой сводкой. Реальный обмен требует настроенного инстанса GREEN-API. В этой проверке живые аккаунты и модель не использовались. Чаты хранятся в памяти вкладки.',
      'The demo uses fictional messages and a preset summary. Live messaging requires a configured GREEN-API instance. No live account or model was used for this check. Chats live in tab memory.',
    ),
    caption: t(
      'Локальная копия публичной демоверсии. Переписка вымышленная, сводка подготовлена заранее.',
      'Local copy of the public demo, Russian UI. The conversation is fictional and the summary is preset.',
    ),
    alt: t(
      'Telegram Chat: вымышленная переписка дизайн-команды и открытая краткая сводка.',
      'Telegram Chat with a fictional design team conversation and its summary open.',
    ),
    stack: 'React · TypeScript · Next.js · GREEN-API',
    revision: 'fba3a87',
    status: t(
      'Тестовое задание · в демо вымышленная переписка и готовая сводка',
      'Take-home assignment · fictional chat and preset summary in demo mode',
    ),
    demoTitle: t('Может ли статус откатиться?', 'Can a delivery status go backwards?'),
    scenario: 'status',
    stages: [
      stage(
        t('Сообщение', 'Message'),
        t(
          'В рабочем режиме после ввода текста React добавляет исходящее сообщение и показывает, что оно ещё отправляется.',
          'In connected mode, React adds a pending outgoing message as soon as the user sends the text.',
        ),
        'hooks/use-telegram.ts',
      ),
      stage(
        t('Транспорт', 'Transport'),
        t(
          'В серверном режиме запрос идёт через /api/green с проверкой адреса. Статическая сборка при подключении обращается к GREEN-API напрямую. Демо изолировано.',
          'The server build uses /api/green with a host allowlist. The static build connects to GREEN-API directly when configured. Demo mode is separate.',
        ),
        'lib/chat/api.ts',
      ),
      stage(
        t('Приём', 'Acceptance'),
        t(
          'Ответ sendMessage содержит idMessage. Он связывает локальную запись с последующими событиями. Статус принятия ещё не означает доставку.',
          'The idMessage in the sendMessage response connects a local entry to subsequent events. Acceptance does not imply delivery.',
        ),
        'hooks/use-telegram.ts',
      ),
      stage(
        t('Уведомления', 'Notifications'),
        t(
          'Клиент опрашивает receiveNotification, применяет событие и подтверждает его через deleteNotification. После временного сбоя увеличивает паузу.',
          'The client polls receiveNotification, applies the event, then acknowledges it with deleteNotification. Temporary errors trigger backoff.',
        ),
        'hooks/use-telegram.ts',
      ),
      stage(
        t('Статус', 'Status'),
        t(
          'Модель состояния не заменяет read на delivered для того же сообщения. Ошибки авторизации останавливают повторы опроса.',
          'The state model preserves read when a late delivered event arrives for the same message. Authentication errors stop polling retries.',
        ),
        'lib/chat/model.ts',
      ),
    ],
    links: [
      { label: t('Открыть демо', 'Open demo'), url: 'https://hakkee94.github.io/telegram-chat/' },
      { label: t('Код на GitHub', 'Code on GitHub'), url: 'https://github.com/Hakkee94/telegram-chat' },
    ],
  },
]);
for (const skill of profile.skills)
  if (!projects.some((p) => p.id === skill.id)) throw Error('Missing skill target: ' + skill.id);
