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
      en: 'VHost, Direct/Fanout/Topic/Headers/Delayed Exchanges, Publisher Confirms, Basic.Qos, DLX, Priority 0–9',
      zh: 'VHost、全类型 Exchange、Publisher Confirms 批量确认、Basic.Qos、死信 DLX、0–9 优先级',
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
      en: 'O(depth) Segment Trie, QoS 0/1/2, $share Shared Subs, Atomic Takeover (0x8E), LWT, Retained, ~2 KiB Idle RAM',
      zh: 'O(depth) 前缀树、QoS 0/1/2、$share 共享订阅、0x8E 原子接管、LWT、Retained、空闲缓冲收缩',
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
    name: 'Kafka Wire Protocol',
    ports: ':9092',
    ecosystems: {
      en: 'kafka-clients, librdkafka, Flink, Spark, Debezium CDC, Vector, Go Sarama/Franz-go',
      zh: 'kafka-clients、librdkafka、Flink/Spark、CDC 日志管道、Go Franz-go',
    },
    highlights: {
      en: 'ApiVersions, Metadata, Produce, Fetch, ConsumerGroup, OffsetCommit + zero-copy cross-protocol queue bridge',
      zh: 'Produce/Fetch/ConsumerGroup/OffsetCommit + 与企业队列双向零拷贝映射 (KAFKA.<topic>)',
    },
    replaces: 'Apache Kafka (Edge/Unified)',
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
      en: 'CONNECT/SEND/SUBSCRIBE/ACK/NACK/BEGIN/COMMIT/ABORT + heartbeats + SQL Selector headers',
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
  title: { en: string; zh: string };
  desc: { en: string; zh: string };
}

export const DOC_NAV: DocNavItem[] = [
  {
    slug: 'getting-started',
    title: { en: 'Getting Started & Quickstart', zh: '快速开始（60 秒上手）' },
    desc: { en: 'Install, launch single-port broker, send your first message.', zh: '安装单二进制、启动多协议端口并完成首次收发。' },
  },
  {
    slug: 'protocols',
    title: { en: '9 Protocols & Drop-in Migration', zh: '全 9 协议与零改造替换指南' },
    desc: { en: 'Connect RabbitMQ, Qpid JMS, MQTT 5, Kafka, IBM MQ, OpenWire & STOMP.', zh: '无缝接入 RabbitMQ、JMS、MQTT 5、Kafka、IBM MQ 与 OpenWire。' },
  },
  {
    slug: 'aetherwire',
    title: { en: 'AetherWire v1 Binary Spec', zh: 'AetherWire v1 二进制协议规范' },
    desc: { en: '16-byte LE wire layout, 9 OpCodes, and Rust/Python/Go clients.', zh: '16 字节帧头、9 个 OpCode 及 Rust/Python/Go 极简客户端。' },
  },
  {
    slug: 'durability',
    title: { en: 'Durability Tiers & Capacity Sizing', zh: '持久性分级配置与容量规划' },
    desc: { en: 'Transient/Async/Sync WAL, Multi-Raft modes, aether.json templates.', zh: '三级持久性、Multi-Raft 模式、生产 aether.json 模板与容量公式。' },
  },
  {
    slug: 'operations',
    title: { en: 'Web Console, SSH TUI & Ops SOPs', zh: 'Web 管控台、SSH TUI 与排障手册' },
    desc: { en: '10-module Console, MQTT Lens, aether-broker top/ctl, and 6 SOPs.', zh: '10 模块管控台、MQTT 透镜、SSH top/ctl 与 6 大排障 SOP。' },
  },
  {
    slug: 'security-plugins',
    title: { en: 'RBAC, Audit Rollback & Plugins', zh: 'RBAC 安全、审计回滚与动态插件' },
    desc: { en: 'TLS 1.3/mTLS, 5-role RBAC, PostgreSQL history, C-ABI Native plugins.', zh: 'TLS 1.3/mTLS、5 角色 RBAC、PG 配置版本回滚与三层动态插件。' },
  },
  {
    slug: 'ai-mcp',
    title: { en: 'AI Agent MCP & SSE Streaming', zh: 'AI Agent MCP 与 SSE 实时流' },
    desc: { en: '15 built-in MCP JSON-RPC tools and filtered SSE event streams.', zh: '内置 15 个标准 MCP 运维工具与 SQL 过滤实时 SSE 事件流。' },
  },
];

export const SITE_META = {
  name: 'AetherMQ',
  domain: 'https://aethermq.com',
  email: 'sales@aethermq.com',
  securityEmail: 'security@aethermq.com',
  version: 'v1.0 Enterprise GA',
};
