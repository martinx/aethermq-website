export type Locale = 'en' | 'zh';

export interface ProtocolInfo {
  id: string;
  name: string;
  ports: string;
  ecosystems: { en: string; zh: string };
  highlights: { en: string; zh: string };
  replaces: string;
  status: string;
}

export const PROTOCOLS: ProtocolInfo[] = [
  {
    id: 'amqp091',
    name: 'AMQP 0-9-1',
    ports: ':5672 (Auto-Sniff) / :5671 TLS',
    ecosystems: {
      en: 'Spring AMQP, RabbitTemplate, Pika, Celery, amqp091-go, lapin, MassTransit',
      zh: 'Spring AMQP、RabbitTemplate、Python Pika/Celery、Go amqp091-go、Rust lapin',
    },
    highlights: {
      en: 'VHost, Direct/Fanout/Topic/Headers/Delayed Exchanges, Publisher Confirms, Basic.Qos, DLX, x-queue-type=stream on Pool B',
      zh: 'VHost、全类型 Exchange、Publisher Confirms、Basic.Qos、DLX、x-queue-type=stream 共享池 B 无限回溯',
    },
    replaces: 'RabbitMQ 3.x / 4.x',
    status: 'GA',
  },
  {
    id: 'amqp10',
    name: 'AMQP 1.0 + JMS 2.0 / Jakarta 3.0',
    ports: ':5672 (Auto-Sniff) / :5671 TLS',
    ecosystems: {
      en: 'Apache Qpid JMS, Spring JMS, Jakarta Messaging 3.0, fe2o3-amqp, Azure/OASIS clients',
      zh: 'Apache Qpid JMS、Spring JMS、Jakarta 3.0、Rust fe2o3-amqp、标准 OASIS 客户端',
    },
    highlights: {
      en: 'Flow Credit, Nondestructive Browse, SQL-92 Selector, DeliveryDelay, JMSXGroupID, Shared Subs, XA 2PC',
      zh: '链路级 Flow Credit、无损 Browse、SQL-92 Selector、延迟投递、消息分组、共享订阅、XA 2PC',
    },
    replaces: 'ActiveMQ Artemis / Enterprise JMS',
    status: 'GA',
  },
  {
    id: 'mqtt',
    name: 'MQTT 3.1 / 3.1.1 / 5.0 + WS',
    ports: ':1883 / :5672 Sniff / GET /mqtt',
    ecosystems: {
      en: 'Paho, MQTT.js, Rumqttc, Mosquitto, Embedded C/RTOS, Automotive & IoT Gateways',
      zh: 'Paho、MQTT.js、Rumqttc、嵌入式 RTOS、车联网与工业 IoT 终端、浏览器 WebSocket',
    },
    highlights: {
      en: 'O(depth) Trie, QoS 0/1/2, $share Subs, 0x8E Takeover, LWT, Persistent Sessions & Retained (Group 0 Raft), ~2 KiB Idle RAM',
      zh: 'O(depth) 前缀树、QoS 0/1/2、$share 共享订阅、0x8E 原子接管、LWT、持久化会话与 Retained（重启不丢）',
    },
    replaces: 'EMQX / HiveMQ / Mosquitto',
    status: 'GA',
  },
  {
    id: 'ibmmq',
    name: 'IBM MQ FAP & REST v1/v2/v3',
    ports: ':1414 (FAP) / :9443 (REST)',
    ecosystems: {
      en: 'Legacy C/COBOL/Java MQI apps, IBM MQ REST callers, Serverless & Webhook clients',
      zh: '存量银行/政企 C/COBOL/Java MQI 应用、IBM MQ REST 调用方、Serverless 与轻量 HTTP',
    },
    highlights: {
      en: 'TSH/TSHM frames, MQMD & MQRFH2 preservation, CCSID transcoding, CorrelId matching, SIMD Keep-Alive HTTP',
      zh: '原生 TSH 帧、MQMD/MQRFH2 保真、CCSID 字符集转码、CorrelId 精准匹配、SIMD Keep-Alive',
    },
    replaces: 'IBM MQ 8.x / 9.x / 10.x',
    status: 'GA',
  },
  {
    id: 'kafka',
    name: 'Kafka Wire Protocol (Pool B StreamLog)',
    ports: ':9092 / :9093 TLS',
    ecosystems: {
      en: 'kafka-clients 3.x, Spring Kafka, kafka-python, librdkafka, Flink, Spark, Debezium CDC, Go Franz-go',
      zh: 'kafka-clients 3.x、Spring Kafka、kafka-python、librdkafka、Flink/Spark、CDC、Go Franz-go',
    },
    highlights: {
      en: 'Persistent Pool B .slog/.cqi, gzip/snappy/lz4/zstd, Headers, Idempotence, Tx + read_committed LSO, Rebalance, SCRAM-SHA-256/512, Wire ACL/Configs, 256 MiB frames, 1-Click DLT Replay, Multi-Raft acks=all',
      zh: '池 B 持久化 .slog/.cqi、4 种压缩、Headers、幂等/事务(read_committed)、Rebalance、SCRAM-SHA-256/512、Wire ACL/Configs、256 MiB 大帧、DLT 一键重投、Multi-Raft acks=all',
    },
    replaces: 'Apache Kafka / Redpanda',
    status: 'GA',
  },
  {
    id: 'rocketmq',
    name: 'Apache RocketMQ 4.x / 5.x (NameServer + Broker)',
    ports: ':9876 / :9877 TLS',
    ecosystems: {
      en: 'Verified live with official Apache RocketMQ Java 5.1.4, SpringBoot Starter 2.3.1 & Go v2.1.2 — single-port NameServer + Broker + --rocketmq-conf broker.conf',
      zh: '已通过官方 Apache RocketMQ Java 5.1.4、SpringBoot Starter 2.3.1 与 Go v2.1.2 实机联调，单端口合一 NameServer+Broker 并原生支持 broker.conf',
    },
    highlights: {
      en: '48B .cqi 64-bit tag_hash pre-filter, SQL-92 Selector, 18 delay levels + arbitrary ms timer, Half-Tx active check (39), LOCK_BATCH_MQ, %RETRY%/%DLQ% replay, HMAC-SHA1 ACL, broker.conf loader',
      zh: '48B .cqi 64位 tag_hash 零载荷预过滤、SQL-92 过滤、18 档延迟/任意定时、Half 事务主动回查(39)、顺序锁、%RETRY%/%DLQ% 一键重投、HMAC-SHA1 ACL、broker.conf 兼容',
    },
    replaces: 'Apache RocketMQ 4.x / 5.x',
    status: 'GA',
  },
  {
    id: 'aetherwire',
    name: 'AetherWire v1 (Native Binary)',
    ports: ':5672 (Auto-Sniff) / TLS / UDS',
    ecosystems: {
      en: 'Ultra-low-latency Rust, Go, Python, C++ trading, AI inference buses & local Sidecars',
      zh: '量化交易、高频自研微服务、AI 推理数据总线、同机 Sidecar UDS IPC',
    },
    highlights: {
      en: '16-byte LE header, vectorized FrameBatch, <50 ns parse, 15.08M msg/s on 4 vCPU UDS, 12.87M msg/s TCP',
      zh: '16 字节小端帧头、向量化 FrameBatch、4 核实测 UDS 1,508 万/s、TCP 1,287 万/s',
    },
    replaces: 'Custom Raw TCP / ZeroMQ / Aeron',
    status: 'GA',
  },
  {
    id: 'openwire',
    name: 'ActiveMQ OpenWire',
    ports: ':61616 / :5672 Sniff',
    ecosystems: {
      en: 'Legacy Java ActiveMQ 5.x (activemq-client) workloads with zero JAR replacement',
      zh: '存量 ActiveMQ 5.x 老系统，无需更换 JAR 依赖直接迁移接入',
    },
    highlights: {
      en: 'WireFormatInfo, Connection/Session/Producer/Consumer Info, MessageAck, TransactionInfo',
      zh: '原生兼容 WireFormatInfo / Producer / Consumer / MessageAck / 事务指令',
    },
    replaces: 'ActiveMQ Classic 5.x',
    status: 'GA',
  },
  {
    id: 'stomp',
    name: 'STOMP 1.2 (TCP + WebSocket)',
    ports: ':5672 Sniff / GET /ws',
    ecosystems: {
      en: 'Browser real-time push, Spring WebSocket STOMP, Ruby, PHP, Perl, lightweight scripts',
      zh: '浏览器实时推送、Spring WebSocket STOMP、轻量脚本客户端',
    },
    highlights: {
      en: 'CONNECT / SEND / SUBSCRIBE / ACK / NACK / BEGIN / COMMIT / ABORT + heartbeats + SQL Selector headers',
      zh: '完整 STOMP 1.2 事务与心跳帧 + SQL Selector 过滤头 + RFC 6455 WebSocket',
    },
    replaces: 'STOMP Gateways',
    status: 'GA',
  },
  {
    id: 'ai-mcp',
    name: 'Native REST v1 + Agent SSE + MCP',
    ports: ':9443 (HTTP/HTTPS)',
    ecosystems: {
      en: 'AI Agents, Claude / Cursor MCP, Enterprise AIOps, Serverless event-driven workflows',
      zh: 'AI Agent、Claude/Cursor MCP 客户端、企业 AIOps、事件驱动工作流',
    },
    highlights: {
      en: '15 built-in MCP JSON-RPC 2.0 tools + SQL-filtered SSE event streams with clean max_events/timeout close',
      zh: '内置 15 个标准 MCP 运维工具 + SQL 过滤实时 SSE 事件流（毫秒级优雅收尾）',
    },
    replaces: 'Custom Ops Bots & HTTP Bridges',
    status: 'GA',
  },
];

export interface DocNavItem {
  slug: string;
  category: string;
  badge?: string;
  readTime: { en: string; zh: string };
  title: { en: string; zh: string };
  desc: { en: string; zh: string };
}

export interface DocCategory {
  id: string;
  title: { en: string; zh: string };
  desc: { en: string; zh: string };
  items: DocNavItem[];
}

export const DOC_GROUPS: DocCategory[] = [
  {
    id: 'getting-started',
    title: { en: 'Getting Started', zh: '快速入门' },
    desc: {
      en: 'Go from zero to a running multi-protocol broker in 60 seconds, with automated OS preflight tuning.',
      zh: '60 秒启动单二进制多协议 Broker，并完成生产级内核参数自检与调优。',
    },
    items: [
      {
        slug: 'quickstart',
        category: 'getting-started',
        badge: 'Start Here',
        readTime: { en: '4 min', zh: '4 分钟' },
        title: { en: 'Quickstart (60 Seconds)', zh: '60 秒快速上手' },
        desc: {
          en: 'Launch aether serve, publish/consume across AMQP, MQTT & REST, and open the built-in Console.',
          zh: '启动 aether serve，使用 AMQP/MQTT/REST 完成首次收发并打开内置管控台。',
        },
      },
      {
        slug: 'installation',
        category: 'getting-started',
        readTime: { en: '6 min', zh: '6 分钟' },
        title: { en: 'Installation & OS Preflight Tuning', zh: '部署安装与内核自检调优' },
        desc: {
          en: 'Linux/macOS binary, Docker, Kubernetes StatefulSet, systemd, and automatic Preflight checks.',
          zh: '单二进制、Docker/K8s 部署、systemd 服务化与启动期内核 Preflight 自检修复。',
        },
      },
    ],
  },
  {
    id: 'architecture',
    title: { en: 'Architecture & Reliability', zh: '核心架构与高可用' },
    desc: {
      en: 'Understand the Shared-Nothing io_uring core, durability tiers, capacity formulas, and Multi-Raft HA.',
      zh: '深入 Shared-Nothing io_uring 引擎、三级持久性配置、容量规划公式与 Multi-Raft 高可用。',
    },
    items: [
      {
        slug: 'architecture',
        category: 'architecture',
        readTime: { en: '7 min', zh: '7 分钟' },
        title: { en: 'Shared-Nothing Engine & Cold Offload', zh: 'Shared-Nothing 架构与冷热分层' },
        desc: {
          en: 'Thread-per-core execution, zero-copy Bytes fan-out, Single-Port Auto-Sniff, and S3/PG cold tier.',
          zh: '核绑定事件循环、零拷贝扇出、单端口协议自识别与 S3/PG 冷存储分层。',
        },
      },
      {
        slug: 'durability',
        category: 'architecture',
        readTime: { en: '6 min', zh: '6 分钟' },
        title: { en: 'Durability Tiers & Capacity Sizing', zh: '持久性分级与容量规划' },
        desc: {
          en: 'Transient, Async WAL, Sync fdatasync, Multi-Raft quorum, RAM/disk formulas & aether.json.',
          zh: 'Transient/Async/Sync WAL、Multi-Raft 强一致、内存/磁盘估算公式与生产配置模板。',
        },
      },
      {
        slug: 'clustering',
        category: 'architecture',
        readTime: { en: '6 min', zh: '6 分钟' },
        title: { en: 'Multi-Raft HA & Disaster Recovery', zh: 'Multi-Raft 集群高可用与容灾' },
        desc: {
          en: '3/5-node Raft quorum, 186 ms automatic failover, cross-AZ topologies, backup and recovery.',
          zh: '3/5 节点 Multi-Raft 仲裁、186 ms 自动选主切换、跨 AZ 部署与备份恢复。',
        },
      },
    ],
  },
  {
    id: 'protocols',
    title: { en: 'Protocols & Migration', zh: '多协议接入与迁移' },
    desc: {
      en: 'Drop-in migration guides and wire-level specs for all 10 native protocols on a unified Dual-Pool core.',
      zh: '全 10 种原生协议的零改造替换指南、跨协议桥接与线级二进制协议规范。',
    },
    items: [
      {
        slug: 'protocols',
        category: 'protocols',
        readTime: { en: '5 min', zh: '5 分钟' },
        title: { en: '10-Protocol Matrix & Cross-Protocol Bridge', zh: '全 10 协议矩阵与跨协议桥接' },
        desc: {
          en: 'Single-port protocol detection, unified addressing, and zero-copy cross-protocol message routing.',
          zh: '单端口自动协议探测、统一队列命名空间与跨协议零拷贝互通。',
        },
      },
      {
        slug: 'amqp-rabbitmq-jms',
        category: 'protocols',
        readTime: { en: '7 min', zh: '7 分钟' },
        title: { en: 'AMQP 0-9-1 / 1.0, RabbitMQ & JMS', zh: 'RabbitMQ 与 JMS 零改造迁移' },
        desc: {
          en: 'Migrate Spring AMQP, Pika, Celery & Qpid JMS 2.0/Jakarta 3.0 with full Exchanges, DLX & Selectors.',
          zh: 'Spring AMQP、Pika、Qpid JMS 2.0/Jakarta 3.0 零改代码接入，支持死信、延迟与 SQL 选择器。',
        },
      },
      {
        slug: 'mqtt-iot',
        category: 'protocols',
        readTime: { en: '6 min', zh: '6 分钟' },
        title: { en: 'MQTT 5.0 IoT & WebSocket Gateway', zh: 'MQTT 5.0 物联网与 WebSocket' },
        desc: {
          en: 'Million-connection Segment Trie, QoS 0/1/2, $share groups, 0x8E takeover, LWT & browser WS.',
          zh: '百万级 O(depth) 路由树、QoS 0/1/2、共享订阅、0x8E 原子接管、遗嘱消息与浏览器 WS。',
        },
      },
      {
        slug: 'aetherwire',
        category: 'protocols',
        badge: '15.08M/s',
        readTime: { en: '6 min', zh: '6 分钟' },
        title: { en: 'AetherWire v1 Binary Spec & SDKs', zh: 'AetherWire v1 二进制协议与 SDK' },
        desc: {
          en: '16-byte LE wire format, 9 OpCodes, FrameBatch vectorization, and Rust/Python/Go minimal clients.',
          zh: '16 字节小端帧头、9 个 OpCode、批量帧向量化及 Rust/Python/Go 极简客户端。',
        },
      },
      {
        slug: 'kafka-ibmmq',
        category: 'protocols',
        readTime: { en: '6 min', zh: '6 分钟' },
        title: { en: 'Kafka, IBM MQ, OpenWire & STOMP', zh: 'Kafka、IBM MQ、OpenWire 与 STOMP' },
        desc: {
          en: 'Connect Kafka (SCRAM/Tx/DLT), legacy IBM MQ FAP (:1414) & REST, ActiveMQ OpenWire and STOMP 1.2.',
          zh: '接入 Kafka（SCRAM/事务/DLT 重投）、存量 IBM MQ FAP/REST、ActiveMQ OpenWire 与 STOMP 1.2。',
        },
      },
      {
        slug: 'rocketmq',
        category: 'protocols',
        badge: 'New',
        readTime: { en: '7 min', zh: '7 分钟' },
        title: { en: 'Apache RocketMQ 4.x / 5.x Migration', zh: 'Apache RocketMQ 4.x / 5.x 零改造迁移' },
        desc: {
          en: 'Single-port NameServer+Broker, Java/SpringBoot/Go SDKs, broker.conf, Half-Tx check & 3-way Kafka interop.',
          zh: '单端口 NameServer+Broker、Java/SpringBoot/Go 实机验证、broker.conf、半消息回查与 Kafka 互通。',
        },
      },
    ],
  },
  {
    id: 'security',
    title: { en: 'Security, Quotas & Extensibility', zh: '安全认证、限流与扩展' },
    desc: {
      en: 'Enterprise authentication, scoped API Tokens & JWTs, 5-dim ACLs, lock-free quotas, plugins and XA 2PC.',
      zh: '企业级多凭据认证、API Token/JWT、五维资源 ACL、无锁原子限流、动态插件与 XA 分布式事务。',
    },
    items: [
      {
        slug: 'auth-tokens-quotas',
        category: 'security',
        badge: 'New',
        readTime: { en: '8 min', zh: '8 分钟' },
        title: { en: 'Auth, API Tokens, JWT, ACL & Quotas', zh: '账号认证、API Token、JWT、ACL 与限流' },
        desc: {
          en: 'PBKDF2 passwords, amq_tok_* API tokens, HS256 JWT sub claims, 5-dim Resource ACLs & rate quotas.',
          zh: 'PBKDF2 账密、amq_tok_* 令牌、HS256 JWT sub 身份、五维 ACL 权限控制与无锁原子限流。',
        },
      },
      {
        slug: 'plugins-transactions',
        category: 'security',
        readTime: { en: '6 min', zh: '6 分钟' },
        title: { en: 'Dynamic Plugins, Audit & XA 2PC', zh: '三层动态插件、审计回滚与 XA 事务' },
        desc: {
          en: 'C-ABI Native / Embedded / Webhook plugins, PostgreSQL config history rollback & XA 2PC.',
          zh: 'C-ABI 原生/内嵌/Webhook 三层插件、PostgreSQL 配置版本回滚与 XA 两阶段提交。',
        },
      },
    ],
  },
  {
    id: 'operations',
    title: { en: 'Operations & AI Automation', zh: '运维观测与 AI 自动化' },
    desc: {
      en: 'Built-in Web Console, SSH TUI, Preflight diagnostics, Prometheus metrics, SOPs, and 15 AI MCP tools.',
      zh: '内置 Web 管控台、SSH TUI、启动自检告警、Prometheus 指标、6 大排障 SOP 与 15 个 AI MCP 工具。',
    },
    items: [
      {
        slug: 'operations',
        category: 'operations',
        readTime: { en: '7 min', zh: '7 分钟' },
        title: { en: 'Web Console, SSH TUI & Ops SOPs', zh: 'Web 管控台、SSH TUI 与排障 SOP' },
        desc: {
          en: '10-module Console, Preflight warning banner, MQTT Lens, aether top/ctl & 6 production SOPs.',
          zh: '10 模块管控台、自检告警横幅、MQTT 透镜、aether top/ctl 与 6 大生产排障手册。',
        },
      },
      {
        slug: 'kubernetes-helm',
        category: 'operations',
        badge: 'New',
        readTime: { en: '6 min', zh: '6 分钟' },
        title: { en: 'K8s Helm, Rolling Upgrades & Message Trace', zh: 'K8s Helm 部署、零停机升级与全链路轨迹' },
        desc: {
          en: '3-node Helm StatefulSet, online PVC resize, rolling upgrade/rollback scripts & <1ns Message Trace.',
          zh: '3 节点 Helm Chart、PVC 在线扩容、零停机滚动升级/回退剧本与 <1ns 跨协议消息轨迹。',
        },
      },
      {
        slug: 'ai-mcp',
        category: 'operations',
        readTime: { en: '5 min', zh: '5 分钟' },
        title: { en: 'AI Agent MCP (15 Tools) & Filtered SSE', zh: 'AI Agent MCP 与 SQL 过滤 SSE 流' },
        desc: {
          en: 'Connect Claude / Cursor via JSON-RPC 2.0 MCP tools and consume SQL-92 filtered SSE streams.',
          zh: '通过 15 个标准 MCP 工具接入 Claude/Cursor，并订阅带 SQL 过滤的实时 SSE 事件流。',
        },
      },
    ],
  },
];

export const DOC_NAV: DocNavItem[] = DOC_GROUPS.flatMap((g) => g.items);

export const DOC_SLUG_ALIASES: Record<string, string> = {
  'getting-started': 'quickstart',
  'security-plugins': 'auth-tokens-quotas',
};

export const SITE_META = {
  name: 'AetherMQ',
  domain: 'https://aethermq.com',
  email: 'sales@aethermq.com',
  securityEmail: 'security@aethermq.com',
  version: 'v1.0 Enterprise GA',
};
