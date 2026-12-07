import type { DocContent } from './types';

export const DOCS_ZH_PART2: Record<string, DocContent> = {
  protocols: {
    slug: 'protocols',
    category: 'protocols',
    title: '全 10 协议矩阵与跨协议桥接',
    description:
      'AetherMQ 全 10 种原生协议端口总览、单端口自动协议探测、双池统一存储以及零拷贝跨协议路由桥接说明。',
    lead:
      '用一个单一二进制替代 RabbitMQ、EMQX、ActiveMQ、Kafka、RocketMQ 与 IBM MQ 网关。所有协议直接解码进统一的双池核心引擎，天然打通跨协议数据流，彻底告别胶水桥接进程。',
    sections: [
      {
        heading: '全 10 协议端口与自动探测矩阵',
        table: {
          headers: ['协议名称', '默认监听端口', '支持 :5672 自动嗅探', '兼容客户端生态'],
          rows: [
            ['AMQP 0-9-1', ':5672 / :5671 TLS', '是 (AMQP\\0\\0\\9\\1)', 'Spring AMQP、Pika、Celery、amqp091-go、lapin'],
            ['AMQP 1.0 + JMS 2.0 / Jakarta 3.0', ':5672 / :5671 TLS', '是 (AMQP\\0\\1\\0\\0)', 'Apache Qpid JMS、Spring JMS、fe2o3-amqp'],
            ['MQTT 3.1 / 3.1.1 / 5.0 + WS', ':1883 / :5672 / /mqtt', '是 (CONNECT 0x10)', 'Paho、MQTT.js、Rumqttc、Mosquitto、嵌入式 RTOS'],
            ['AetherWire v1（原生二进制）', ':5672 / UDS / TLS', '是 (魔数 0x414D5131)', '超低延迟 Rust、Go、Python、C++ 自研客户端'],
            ['Kafka Wire Protocol（池 B）', ':9092 / :9093 TLS', '独立端口监听', 'kafka-clients 3.x、Spring Kafka、kafka-python、librdkafka、Flink'],
            ['Apache RocketMQ 4.x / 5.x（池 B）', ':9876 / :9877 TLS', '单端口 NameServer+Broker', 'rocketmq-client 5.1.4、SpringBoot Starter 2.3.1、rocketmq-client-go'],
            ['IBM MQ FAP & REST v1/v2/v3', ':1414 (FAP) / :9443', '独立端口监听', '银行/政企存量 C/COBOL/Java MQI 与 IBM REST'],
            ['ActiveMQ OpenWire', ':61616 / :5672', '是 (OpenWire 魔数)', 'ActiveMQ Classic 5.x 老系统零改 JAR 接入'],
            ['STOMP 1.2 (TCP + WebSocket)', ':5672 / GET /ws', '是 (CONNECT/STOMP)', 'Spring WebSocket STOMP、浏览器与轻量脚本'],
            ['Native REST v1 + SSE + AI MCP', ':9443 (HTTP/HTTPS)', 'HTTP 端口', 'Serverless、curl、Claude/Cursor MCP Agent'],
          ],
        },
      },
      {
        heading: '统一命名空间与跨协议零拷贝桥接',
        paragraphs: [
          '无论消息从哪个协议进入，都进入统一的队列与主题存储核心，并自动保持 `content-type`、`correlation-id`、`reply-to` 及自定义业务属性头：',
        ],
        bullets: [
          'MQTT ↔ AMQP / REST 零拷贝互通：物联网设备上报的 `factory/line1/alerts` 可直接被后端 AMQP 消费者或 REST API 消费与追踪。',
          'Kafka ↔ 企业队列双向映射：Kafka Topic `payments` 自动映射至 `KAFKA.payments`，IBM MQ、JMS、AMQP 与 REST 客户端均可直接与 Kafka 生产/消费互通。',
          '企业级消息头保真：IBM MQ `MQMD.CorrelId`、JMS `JMSCorrelationID`、AMQP `correlation_id` 与 MQTT 5.0 `Correlation Data` 无缝互认。',
        ],
        callout: {
          type: 'tip',
          title: '混合协议集群仅需开放极简防火墙端口',
          text: '在负载均衡后仅需开放 `:5671`（TLS 1.3 统一嗅探端口）与 `:9443`（HTTPS REST/Web Console/WebSocket），即可同时承接 AMQP、MQTT、STOMP、OpenWire 与 AetherWire 全量流量。',
        },
      },
    ],
  },

  'amqp-rabbitmq-jms': {
    slug: 'amqp-rabbitmq-jms',
    category: 'protocols',
    title: 'RabbitMQ 与 JMS 零改造迁移',
    description:
      '将现有 RabbitMQ（Spring AMQP/Pika/Go）与企业级 JMS 2.0 / Jakarta 3.0（Apache Qpid JMS）业务零代码改造迁移至 AetherMQ。',
    lead:
      '只需替换连接地址与凭据，即可将存量 RabbitMQ 或 ActiveMQ Artemis 业务平滑迁移至 AetherMQ，立享 66× AMQP Confirm 吞吐提升与极低内存占用。',
    sections: [
      {
        heading: 'RabbitMQ / AMQP 0-9-1 全特性兼容',
        bullets: [
          '全类型交换机：原生支持 `direct`、`fanout`、`topic`（`*`/`#`）、`headers` 以及内置 `x-delayed-message` 延迟交换机（无需额外插件）。',
          '可靠性原语：支持 Publisher Confirms 批量确认（4 核实测 2.85M/s）、`Basic.Qos` 预取、`Ack/Nack/Reject`、死信队列（DLX）、队列/消息级 TTL 与 0–9 优先级队列。',
          '多租户隔离：完整支持 Virtual Host（`vhost`），并与 AetherMQ 细粒度 ACL 权限体系无缝融合。',
        ],
        code: {
          label: 'Java — Spring Boot AMQP 配置示例 (application.yml)',
          body: `spring:
  rabbitmq:
    host: aether.internal.corp
    port: 5672
    username: orders-svc
    password: "\${AETHER_API_TOKEN}"   # 支持账密，也支持直接传入 amq_tok_* 令牌
    virtual-host: /prod
    publisher-confirm-type: correlated
    listener:
      simple:
        prefetch: 256
        acknowledge-mode: manual`,
        },
      },
      {
        heading: 'AMQP 1.0 与 JMS 2.0 / Jakarta Messaging 3.0',
        paragraphs: [
          'Apache Qpid JMS 与 Spring JMS 客户端可直接连接 `amqp://host:5672`（同端口自动识别 AMQP 1.0），原生获得全套企业级 JMS 语义：',
        ],
        bullets: [
          '服务端 SQL-92 Selector 过滤：支持 `region = \'cn\' AND priority >= 5 AND amount BETWEEN 100 AND 5000` 高效过滤，减少无效网络传输。',
          '无损队列浏览（`QueueBrowser`）：随时查看队列内待处理消息而不影响消费位点。',
          '延迟投递（`setDeliveryDelay`）、顺序消息分组（`JMSXGroupID`）、共享持久订阅与 XA 2PC 分布式事务。',
        ],
        code: {
          label: 'Java — Apache Qpid JMS 2.0 接入示例',
          body: `var factory = new JmsConnectionFactory("amqp://aether.internal.corp:5672");
try (JMSContext ctx = factory.createContext("billing-svc", System.getenv("AETHER_TOKEN"))) {
    Queue q = ctx.createQueue("billing.invoices");
    ctx.createProducer()
       .setProperty("region", "apac")
       .setDeliveryDelay(5_000)
       .send(q, "{\\"invoice\\":\\"INV-402\\"}");

    try (JMSConsumer c = ctx.createConsumer(q, "region = 'apac'")) {
        System.out.println("Received: " + c.receiveBody(String.class, 3000));
    }
}`,
        },
      },
    ],
  },

  'mqtt-iot': {
    slug: 'mqtt-iot',
    category: 'protocols',
    title: 'MQTT 5.0 物联网与 WebSocket',
    description:
      '基于 O(depth) 前缀树与 ~2 KiB 空闲连接内存收缩，单机稳定承接十万级 MQTT 3.1.1 / 5.0 IoT 终端与浏览器 WebSocket 实时推送。',
    lead:
      '面向车联网、工业物联网与浏览器实时推送场景设计。AetherMQ 用 O(depth) Segment Trie 替代线性订阅扫描，并在连接空闲时自动收缩缓冲区，让轻量云服务器也能承接海量长连接。',
    sections: [
      {
        heading: 'MQTT 3.1 / 3.1.1 / 5.0 能力清单',
        table: {
          headers: ['核心特性', '实现等级', '生产级工程细节'],
          rows: [
            ['QoS 0 / 1 / 2', '完整支持', '完整 PUBACK / PUBREC / PUBREL / PUBCOMP 状态机与 WAL 持久化'],
            ['通配符路由 (`+`, `#`)', 'O(depth) 前缀树', '十万级通配符订阅下仍保持亚微秒匹配，无线性遍历'],
            ['共享订阅', '`$share/{group}/{topic}`', '后端微服务集群自动负载均衡消费设备上报流量'],
            ['原子会话接管', 'MQTT 5.0 `0x8E`', '同 ClientID 重连时安全踢出旧连接并返回 Session Taken Over 原因码'],
            ['Retained 与遗嘱（LWT）', '完整支持', '持久化保留消息与支持 Will Delay Interval 的遗嘱消息'],
            ['WebSocket 传输', '`:9443` `GET /mqtt`', '原生 RFC 6455 二进制帧，直接对接浏览器 MQTT.js 与 Paho JS'],
          ],
        },
      },
      {
        heading: 'MQTT 5.0 共享订阅与 Token 接入示例',
        code: {
          label: 'JavaScript — MQTT.js 接入示例（TCP / WebSocket）',
          body: `import mqtt from 'mqtt';

// 浏览器 WebSocket：wss://aether.internal.corp:9443/mqtt
// 原生 TCP / TLS：  mqtts://aether.internal.corp:1883
const client = mqtt.connect('mqtt://127.0.0.1:1883', {
  protocolVersion: 5,
  clientId: 'telemetry-worker-01',
  username: 'iot-ingest',
  password: process.env.AETHER_API_TOKEN,
  clean: false,
  properties: { sessionExpiryInterval: 3600 },
});

client.on('connect', () => {
  // 多副本消费者按组负载均衡消费车联网遥测数据
  client.subscribe('$share/ingestors/fleet/+/telemetry', { qos: 1 });
});

client.on('message', (topic, payload, packet) => {
  console.log(topic, payload.toString(), packet.properties?.userProperties);
});`,
        },
        callout: {
          type: 'tip',
          title: '内置 MQTT 透镜（MQTT Lens）',
          text: '直接打开 Web 管控台「MQTT Lens」页面，即可实时检索在线 ClientID、查看 Retained 保留主题、`$share` 订阅组并在线调试发布，无需额外安装客户端工具。',
        },
      },
    ],
  },

  aetherwire: {
    slug: 'aetherwire',
    category: 'protocols',
    title: 'AetherWire v1 二进制协议与 SDK',
    description:
      'AetherWire v1 极简二进制线级协议规范：16 字节小端帧头、9 个 OpCode、批量向量化帧与 15.08M msg/s 极速接入指南。',
    lead:
      '当量化交易、高频自研微服务、AI 推理总线或同机 Sidecar IPC 需要突破传统协议解析开销时，AetherWire v1 以 16 字节定长小端帧头与向量化批量帧，在 4 vCPU 上跑出 1,508 万/s（UDS）与 1,287 万/s（TCP）吞吐。',
    sections: [
      {
        heading: '16 字节小端帧头布局',
        paragraphs: [
          'AetherWire v1 可直接复用 `:5672` 嗅探端口、`:5671` TLS 端口或本地 Unix Domain Socket（`--uds /run/aether.sock`）。首包发送 4 字节魔数 `AMQ1`（`0x41 0x4D 0x51 0x31`）即可零握手开销进入极速二进制通道。',
        ],
        table: {
          headers: ['字节偏移', '类型', '字段名', '说明'],
          rows: [
            ['0..4', 'u32 LE', 'magic', '固定魔数 0x31514D41（线序 "AMQ1"）'],
            ['4', 'u8', 'opcode', '指令码（0x01..0x09）'],
            ['5', 'u8', 'flags', 'Bit 0: 持久化，Bit 1: 需要 ACK，Bit 2: 压缩标志'],
            ['6..8', 'u16 LE', 'queue_len', 'UTF-8 队列名字节长度'],
            ['8..12', 'u32 LE', 'payload_len', '载荷总字节数（或 Batch 拼接体长度）'],
            ['12..16', 'u32 LE', 'seq_or_count', '请求关联序号（在 0x08 批量发布中表示条数）'],
          ],
        },
      },
      {
        heading: '9 个核心 OpCode',
        table: {
          headers: ['OpCode', '名称', '方向', '语义说明'],
          rows: [
            ['0x01', 'AUTH', 'C → S', '支持账密、amq_tok_* API Token 或 JWT 认证'],
            ['0x02', 'PUB', 'C → S', '单条消息极速发布'],
            ['0x03', 'SUB', 'C → S', '订阅队列并声明流控预取窗口'],
            ['0x04', 'DELIVER', 'S → C', '服务端零拷贝推送消息帧'],
            ['0x05', 'ACK', 'C → S', '按序号确认消费成功'],
            ['0x06', 'NACK', 'C → S', '拒收并重投/转死信'],
            ['0x07', 'PING / PONG', '双向', '零载荷保活心跳帧'],
            ['0x08', 'PUB_BATCH', 'C → S', '向量化批量发布（单次系统调用打包 64+ 条帧）'],
            ['0x09', 'ACK_RESP / ERR', 'S → C', '返回批量确认或结构化错误码（含 429 限流码）'],
          ],
        },
      },
      {
        heading: '极简无依赖 Python 发布示例',
        code: {
          label: 'Python — AetherWire v1 零依赖接入',
          body: `import socket, struct

def aether_publish(sock, queue: str, payload: bytes, seq: int = 1):
    q = queue.encode('utf-8')
    # 魔数 "AMQ1", Op 0x02 (PUB), Flags 0x02 (need_ack), queue_len, payload_len, seq
    header = struct.pack('<4sBBHII', b'AMQ1', 0x02, 0x02, len(q), len(payload), seq)
    sock.sendall(header + q + payload)

with socket.create_connection(('127.0.0.1', 5672)) as s:
    aether_publish(s, 'alpha.ticks', b'{"sym":"NVDA","px":142.85}', seq=1)`,
        },
        callout: {
          type: 'note',
          title: '实测吞吐参考（4 vCPU · 256B · Batch64）',
          text: '本机 UDS（`--uds`）：15.08M msg/s（Peak RAM）；TCP：12.87M msg/s（Peak RAM），开启 Async WAL 落盘仍可达 4.41M msg/s。',
        },
      },
    ],
  },

  'kafka-ibmmq': {
    slug: 'kafka-ibmmq',
    category: 'protocols',
    title: 'Kafka、IBM MQ、OpenWire 与 STOMP',
    description:
      '接入原生 Kafka（含 SASL PLAIN）、存量 IBM MQ FAP (:1414) 与 REST v1/v2/v3、ActiveMQ OpenWire 与 STOMP 1.2 WebSocket。',
    lead:
      '大型政企与金融系统往往多代中间件并存。AetherMQ 原生兼容 Kafka、IBM MQ、OpenWire 与 STOMP 1.2，既能平滑替代高昂商业授权，又能让新老系统零门槛共享事件流。',
    sections: [
      {
        heading: 'Kafka 协议（:9092）与 SASL PLAIN 认证',
        paragraphs: [
          '直接对接 `kafka-clients`、`librdkafka`、Go `franz-go`/`sarama`、Flink 与 Vector，完整支持 Produce、Fetch、Metadata、ConsumerGroup、OffsetCommit 以及 SASL PLAIN 认证（密码字段同时兼容账密、`amq_tok_*` 令牌与 JWT）：',
        ],
        code: {
          label: 'Shell — 使用 kcat (librdkafka) 带 SASL PLAIN 收发',
          body: `# 使用账号 + API Token 生产消息
echo '{"event":"click","uid":42}' | kcat -P -b 127.0.0.1:9092 -t web.events \\
  -X security.protocol=SASL_PLAINTEXT \\
  -X sasl.mechanisms=PLAIN \\
  -X sasl.username=analytics-svc \\
  -X sasl.password="amq_tok_7f2a1b3c_..."

# 从头消费验证
kcat -C -b 127.0.0.1:9092 -t web.events -o beginning -c 1`,
        },
      },
      {
        heading: 'IBM MQ FAP（:1414）与 REST v1/v2/v3',
        paragraphs: [
          '专为金融与政企存量系统替换打造，C/COBOL/Java MQI 客户端零重写：',
        ],
        bullets: [
          '原生 FAP TSH/TSHM 帧：完整保真 `MQMD`（`MsgId`、`CorrelId`、`ReplyToQ`、`Persistence`、`Expiry`）与 `MQRFH2` 扩展头。',
          '内置 CCSID 转码：线速支持 EBCDIC/ASCII/UTF-8/GBK（CCSID 37、500、819、1208、1381）字符集自动转码。',
          '兼容 IBM MQ REST API：在 `:9443` 暴露 `/ibmmq/rest/v1|v2|v3/messaging/qmgr/{qmgr}/queue/{queue}/message`，采用 SIMD Keep-Alive 引擎加速。',
        ],
      },
      {
        heading: 'ActiveMQ OpenWire（:61616）与 STOMP 1.2',
        bullets: [
          'OpenWire：原生支持 `activemq-client` 5.x 老系统，兼容 `ConnectionInfo` 鉴权、事务与 `MessageAck`，无需替换业务 JAR 包。',
          'STOMP 1.2：支持 `:5672` TCP 嗅探与 `:9443` `GET /ws` 浏览器 WebSocket 接入，完整支持事务帧、心跳与 SQL Selector 头过滤。',
        ],
      },
    ],
  },

  'auth-tokens-quotas': {
    slug: 'auth-tokens-quotas',
    category: 'security',
    title: '账号认证、API Token、JWT、ACL 与限流',
    description:
      '全协议统一认证鉴权体系：PBKDF2 账号密码、作用域 API Token（amq_tok_*）、HS256 JWT（含 sub 身份声明）、五维资源 ACL 与无锁原子限流。',
    lead:
      'AetherMQ 在全 10 种协议与管控台之间建立了统一的身份、细粒度权限与无锁限流平面。无论客户端来自 AMQP、MQTT、Kafka、RocketMQ、OpenWire 还是 REST，都遵循同一套最小权限与配额规则。',
    sections: [
      {
        heading: '三种统一认证凭据模式',
        table: {
          headers: ['凭据类型', '格式 / 传递方式', '标准身份主体 (`sub`)', '推荐适用场景'],
          rows: [
            ['1. 账号 + 密码', 'PBKDF2-HMAC-SHA256 独立加盐哈希（Basic Auth / SASL / CONNECT）', '`usr:<username>`', '管理员登录、传统应用、RabbitMQ/MQTT 存量迁移'],
            ['2. 作用域 API Token', '`amq_tok_<id8>_<secret32>`（Bearer 头或直接填入密码框）', '`tok:<id8>@<owner>`', '微服务、CI/CD、IoT 网关、按服务独立轮换与限流'],
            ['3. 标准 JWT 令牌', 'HS256 签名 JWT（`Authorization: Bearer <jwt>` 或密码框）', 'JWT `sub` 声明（如 `svc-billing` / SSO 用户）', '企业 IdP/SSO 联邦、短生命周期零信任调用'],
          ],
        },
        callout: {
          type: 'tip',
          title: '传统协议零改造使用 API Token 与 JWT',
          text: 'AMQP 0-9-1、MQTT、Kafka SASL PLAIN、OpenWire、STOMP 等仅含 username/password 槽位的客户端，只需把 `amq_tok_*` 或 JWT 填入密码字段即可直接认证，无需更换任何 SDK。',
        },
      },
      {
        heading: '五维细粒度资源 ACL 与权限交集隔离',
        paragraphs: [
          '每个账号与 API Token 均可配置五个维度的资源访问控制。Token 的最终生效权限严格等于其所属账号与 Token 自身声明的交集（`effective = owner ∩ token`），彻底杜绝越权提权：',
        ],
        bullets: [
          '队列/主题通配符分权：独立配置 `allow_publish`、`allow_consume` 与 `allow_browse` 规则（如 `orders.*`、`iot/east/#`）。',
          '显式拒绝优先（`deny_resources`）：拒绝规则永远高于通配符放行（例如放行 `orders.*` 但明确拒绝 `orders.audit.*`）。',
          '协议白名单（`allowed_protocols`）：可将 IoT 令牌锁定仅允许 `["mqtt"]`，即使泄露也无法连接 Kafka 或 REST 管理口。',
          '来源网段限制（`allowed_cidrs`）：按 CIDR 限制允许接入的内网网段（如 `["10.20.0.0/16", "127.0.0.1/32"]`）。',
          '有效期与秒级吊销：支持设置 `expires_at`，在 Web 管控台或 REST 一键吊销（接入 PostgreSQL 时自动持久化同步）。',
        ],
      },
      {
        heading: '无锁原子限流配额（Per-Principal Quotas）',
        paragraphs: [
          '为防止多租户场景下单个异常客户端打满整机 CPU 或带宽，每个账号与 API Token 均可配置 5 项纳秒级无锁原子配额：',
        ],
        table: {
          headers: ['限流字段', '控制维度', '超限触发行为'],
          rows: [
            ['`max_connections`', '单主体最大并发连接数', '拒绝新建连接（REST `429` / MQTT `0x89` / AMQP `403`）'],
            ['`max_publish_msg_per_sec`', '1 秒无锁滑动窗口发布速率（条/秒）', '立即限流并返回 `429 Too Many Requests`'],
            ['`max_publish_bytes_per_sec`', '单主体入站带宽上限（字节/秒）', '防止大报文发布打满共享网卡带宽'],
            ['`max_consume_msg_per_sec`', '单主体出站消费速率上限（条/秒）', '保护下游数据库不被突发积压洪峰击穿'],
            ['`max_message_bytes`', '单条消息最大字节限制', '在内存分配前拦截超大恶意载荷'],
          ],
        },
      },
      {
        heading: '生成密码哈希与签发作用域 API Token',
        code: {
          label: 'Shell — 生成 PBKDF2 哈希并签发带限流的 API Token',
          body: `# 1. 为 aether.json 生成高强度 PBKDF2-HMAC-SHA256 密码哈希
aether hash-password "ChangeMe-Prod-2026!"

# 2. 使用账密登录换取 HS256 JWT（内含标准 sub、ACL 与配额声明）
curl -s -X POST http://127.0.0.1:9443/api/v1/auth/login \\
  -H "Content-Type: application/json" \\
  -d '{"username":"admin","password":"ChangeMe-Prod-2026!"}' | jq

# 3. 签发一枚绑定 MQTT 协议、内网 CIDR、五维 ACL 与无锁限流的 API Token
curl -s -X POST http://127.0.0.1:9443/api/v1/tokens \\
  -u admin:ChangeMe-Prod-2026! \\
  -H "Content-Type: application/json" \\
  -d '{
    "name": "iot-gateway-east",
    "roles": ["developer"],
    "ttl_secs": 2592000,
    "allow_publish": ["iot/east/#"],
    "allow_consume": ["cmd/east/#"],
    "allow_browse": ["iot/east/#"],
    "deny_resources": ["iot/east/admin/#"],
    "allowed_protocols": ["mqtt"],
    "allowed_cidrs": ["10.40.0.0/16"],
    "quota": {
      "max_connections": 500,
      "max_publish_msg_per_sec": 5000,
      "publish_burst": 8000,
      "max_publish_bytes_per_sec": 10485760,
      "max_message_bytes": 65536
    }
  }' | jq`,
        },
        callout: {
          type: 'warn',
          title: 'Token 明文仅在创建时展示一次',
          text: '服务端与 PostgreSQL 仅保存 API Token 密钥的 SHA-256 摘要，请立即将返回的 `amq_tok_...` 明文存入您的密钥管理系统（如 Vault / KMS）。',
        },
      },
    ],
  },

  'plugins-transactions': {
    slug: 'plugins-transactions',
    category: 'security',
    title: '三层动态插件、审计回滚与 XA 事务',
    description:
      '通过 C-ABI 原生插件、内嵌规则与异步 Webhook 扩展 Broker 行为，结合 PostgreSQL 配置版本审计回滚与分布式 XA 2PC 事务满足金融合规要求。',
    lead:
      '企业级消息基础设施需要无需魔改内核即可扩展的插件机制、可审计可回滚的配置变更体系，以及跨数据库与消息队列的强一致 XA 两阶段提交能力。',
    sections: [
      {
        heading: '三层动态插件体系',
        table: {
          headers: ['插件层级', '运行方式', '延迟开销', '典型业务场景'],
          rows: [
            ['1. 原生 C-ABI（`.so`/`.dylib`）', '进程内动态加载', '< 1 µs', '热路径自定义认证、国密/载荷加解密、强 Schema 校验'],
            ['2. 内嵌声明式规则', '引擎内置钩子管线', '< 5 µs', '消息头增强、敏感字段脱敏、主题重写与智能路由'],
            ['3. 异步 HTTP Webhook', '进程外 HTTP/2 回调', '异步非阻塞', 'SIEM 安全告警联动、钉钉/飞书/PagerDuty 运维通知'],
          ],
        },
      },
      {
        heading: 'PostgreSQL 审计历史与配置一键回滚',
        paragraphs: [
          '对接 PostgreSQL 元数据库后，每一次用户/Token 变更、ACL 权限调整、队列拓扑修改与插件配置更新都会记录不可篡改的版本快照（含操作者 `sub`、时间戳、来源 IP 与 JSON Diff），误操作时可一键回滚至任意历史版本。',
        ],
        code: {
          label: 'Shell — 查看审计版本与一键回滚',
          body: `# 查询最近 10 次配置变更版本快照
curl -s "http://127.0.0.1:9443/api/v1/versions?limit=10" \\
  -H "Authorization: Bearer amq_tok_admin_..." | jq

# 将配置回滚至第 42 号历史版本
curl -s -X POST http://127.0.0.1:9443/api/v1/versions/42/rollback \\
  -H "Authorization: Bearer amq_tok_admin_..." | jq`,
        },
      },
      {
        heading: '分布式 XA 2PC 两阶段提交',
        paragraphs: [
          '在 AMQP 1.0/JMS、IBM MQ FAP 与 OpenWire 上原生支持标准 X/Open XA 事务（`XA_START`、`XA_END`、`XA_PREPARE`、`XA_COMMIT`、`XA_ROLLBACK`、`XA_RECOVER`）。所有处于 `PREPARED` 状态的事务分支均持久化落盘至 WAL 与 Multi-Raft 日志，节点异常重启后事务管理器可无损恢复悬挂分支。',
        ],
      },
    ],
  },

  operations: {
    slug: 'operations',
    category: 'operations',
    title: 'Web 管控台、SSH TUI 与排障 SOP',
    description:
      '使用内置 10 模块 Web 管控台、SSH 终端 aether top/ctl、Preflight 启动自检告警横幅、Prometheus 指标与 6 大生产排障手册高效运维 AetherMQ。',
    lead:
      'AetherMQ 将全套 Day-2 运维工具直接编译进单二进制：无论您偏好浏览器可视化管控台，还是习惯纯 SSH 终端巡检，打开即看全貌。',
    sections: [
      {
        heading: '内置 10 模块 Web 管控台（:9443）',
        bullets: [
          '总览与 Preflight 告警横幅：实时监控吞吐、P50/P99 延迟与 RSS 内存；若启动自检发现内核参数或证书风险，顶部自动弹出可展开黄色告警横幅与一键修复建议。',
          '队列与主题浏览器：查看积压深度、在途消息、DLX 绑定，支持无损 Browse 检索与在线模拟发布。',
          'MQTT 透镜（MQTT Lens）：实时查看 IoT 设备会话、`$share` 共享订阅组、Retained 主题与重复连接接管记录。',
          '安全与 API Token 管理：可视化管理 PBKDF2 用户、签发/吊销 `amq_tok_*` 令牌、配置五维 ACL 与无锁限流配额。',
          '集群拓扑、插件与 Prometheus：监控 Multi-Raft Leader 分布、插件状态并暴露标准 `/metrics` 指标端点。',
        ],
      },
      {
        heading: 'SSH 终端监控（aether top）与 CLI（aether ctl）',
        code: {
          label: 'Shell — 纯终端日常巡检与运维命令',
          body: `# 无需浏览器，通过 SSH 直接启动实时运维仪表盘
aether top --url http://127.0.0.1:9443 --user admin --pass 'ChangeMe-Prod-2026!'

# 脚本化管理指令
aether ctl --url http://127.0.0.1:9443 stats
aether ctl --url http://127.0.0.1:9443 queues
aether ctl --url http://127.0.0.1:9443 purge dead.letters
aether ctl validate-config /etc/aether/aether.json

# 抓取 Prometheus 核心指标
curl -s http://127.0.0.1:9443/metrics | grep -E "aether_(messages|connections|rss)"`,
        },
      },
      {
        heading: '生产环境 6 大高频排障 SOP',
        table: {
          headers: ['故障现象 / 告警', '首要排查入口', '标准处置 SOP'],
          rows: [
            ['1. 突发 `EMFILE` 或建连被拒', '查看 `/api/v1/system` 的 `preflight_warnings`', '拉高容器 `--ulimit nofile=262144:524288` 并调大 `somaxconn=65535`'],
            ['2. WAL 落盘延迟高于基线', '检查 `io_uring` 与文件系统类型自检项', '放行 `io_uring` seccomp + `memlock=-1`，将数据目录迁离 overlayfs 至本地 NVMe'],
            ['3. 队列深度持续攀升', '管控台对比 `in_flight` 与在线消费者数', '扩容消费者、适度提高 `Basic.Qos` 预取值或排查业务消费阻塞与 ACK 超时'],
            ['4. 客户端频繁收到 `429` 限流', '检查主体限流指标与审计日志', '调大对应 API Token 的 `max_publish_msg_per_sec`/`max_connections` 或排查重试风暴'],
            ['5. RSS 内存逼近 `--memory-mb`', '排序查看最大积压队列与冷卸载状态', '开启 S3/PG 冷热分层卸载，或为非核心队列配置 `max-length` 与消息 TTL'],
            ['6. TLS 证书临近过期（<30 天）', '查看管控台顶部 Preflight 告警横幅', '替换新证书文件并执行热重载，全过程不断开存量长连接'],
          ],
        },
      },
    ],
  },

  'ai-mcp': {
    slug: 'ai-mcp',
    category: 'operations',
    title: 'AI Agent MCP 与 SQL 过滤 SSE 流',
    description:
      '内置 15 个标准 JSON-RPC 2.0 MCP 工具直接对接 Claude/Cursor/AIOps，并通过带 SQL-92 过滤的实时 SSE 流驱动智能体工作流。',
    lead:
      'AetherMQ 原生为 AI 时代打造：无需编写额外运维胶水服务，AI Agent 即可在严格 RBAC 权限边界内通过 15 个标准 MCP 工具诊断集群，或通过 SQL 过滤的 SSE 流实时响应关键业务事件。',
    sections: [
      {
        heading: '内置 15 个标准 MCP JSON-RPC 2.0 工具',
        paragraphs: [
          '通过 `aether mcp`（Stdio 模式）或 `POST /mcp`（HTTP JSON-RPC 模式）直接接入 Claude Desktop、Cursor 或企业自研 AIOps 平台，所有工具调用均受 API Token 五维 ACL 约束：',
        ],
        table: {
          headers: ['工具分类', '内置 MCP 工具清单'],
          rows: [
            ['系统与自检诊断', '`system_status`、`preflight_report`、`cluster_topology`、`metrics_snapshot`'],
            ['队列与消息观测', '`list_queues`、`inspect_queue`、`browse_messages`、`publish_message`、`purge_queue`'],
            ['MQTT 与连接排查', '`list_connections`、`mqtt_sessions`、`mqtt_retained_topics`'],
            ['安全与审计治理', '`list_tokens`、`audit_history`、`rollback_config`'],
          ],
        },
        code: {
          label: 'JSON — Cursor / Claude Desktop MCP 配置示例',
          body: `{
  "mcpServers": {
    "aethermq-prod-readonly": {
      "command": "/usr/local/bin/aether",
      "args": ["mcp", "--url", "https://aether.internal.corp:9443"],
      "env": {
        "AETHER_TOKEN": "amq_tok_readonly_..."
      }
    }
  }
}`,
        },
      },
      {
        heading: '带 SQL-92 过滤的实时 SSE 事件流',
        paragraphs: [
          'AI Agent 与 Serverless 工作流可通过标准 HTTP SSE 订阅队列实时事件，支持服务端 SQL-92 过滤以及 `max_events` / `timeout_ms` 毫秒级确定性收尾（避免 Agent 工具调用发生长连接挂死）：',
        ],
        code: {
          label: 'Shell — 订阅带 SQL 过滤的实时 SSE 事件流',
          body: `curl -N -H "Authorization: Bearer amq_tok_agent_..." \\
  "http://127.0.0.1:9443/api/v1/queues/alerts.prod/stream?selector=severity%3D'critical'&max_events=20&timeout_ms=15000"`,
        },
        callout: {
          type: 'tip',
          title: '为 AI Agent 遵循最小权限原则',
          text: '强烈建议为只读诊断型 AI Agent 签发专属 `amq_tok_*` 令牌：仅授予 `allow_browse`（不授予 `allow_consume` 与删除/管理权限），并绑定较低的 `max_consume_msg_per_sec` 配额。',
        },
      },
    ],
  },
};
