import type { DocContent } from './types';

export const DOCS_ZH_PART3: Record<string, DocContent> = {
  rocketmq: {
    slug: 'rocketmq',
    category: 'protocols',
    title: 'Apache RocketMQ 4.x / 5.x 零改造迁移指南',
    description:
      '使用官方 Apache RocketMQ Java 5.1.4、SpringBoot Starter 2.3.1 与 Go v2.1.2 客户端零改直连 AetherMQ：单端口 NameServer+Broker、broker.conf 兼容、半消息事务回查与 Kafka 三向零拷贝互通。',
    lead:
      '用一个纯 Rust 零 GC 二进制替代传统的 NameServer + Broker + Controller 多进程 JVM 集群。AetherMQ 在单端口 `:9876`（及 TLS `:9877`）原生实现 RocketMQ Remoting 协议，底层直挂池 B StreamLogStore，已通过官方 Java / SpringBoot / Go SDK 实机全链路验收。',
    sections: [
      {
        heading: '单端口 NameServer + Broker 启动与 broker.conf 兼容',
        paragraphs: [
          '传统 RocketMQ 需独立部署维护 NameServer、Broker 与 Controller 进程；AetherMQ 将路由与数据面合一监听于 `--rocketmq-bind 0.0.0.0:9876`（可选 `--rocketmq-tls-bind 0.0.0.0:9877`），并原生支持 `--rocketmq-conf` 加载存量 `broker.conf` 参数。',
        ],
        code: {
          label: 'Shell — 启动 RocketMQ + Kafka 共享池 B 并加载 broker.conf',
          body: `aether serve \\
  --shards 4 --stream-stripes 4 \\
  --data-dir /var/lib/aether \\
  --bind 0.0.0.0:5672 \\
  --kafka-bind 0.0.0.0:9092 \\
  --rocketmq-bind 0.0.0.0:9876 \\
  --rocketmq-conf /etc/rocketmq/broker.conf \\
  --rest-bind 0.0.0.0:9443`,
        },
        table: {
          headers: ['broker.conf 配置项', 'AetherMQ 映射行为', '说明'],
          rows: [
            ['brokerClusterName / brokerName', 'RocketMqBrokerState 集群元数据', '自动透传至 GET_ROUTEINFO_BY_TOPIC(105) 与集群查询(106)'],
            ['listenPort', '默认 --rocketmq-bind 端口', '未显式传 --rocketmq-bind 时自动按该端口监听'],
            ['flushDiskType', 'SYNC_FLUSH → sync / ASYNC_FLUSH → async', '直接控制池 B .slog 与状态日志刷盘等级'],
            ['maxMessageSize', '抬升 --max-message-bytes 上限', '支持最高 256 MiB 大报文边界测试'],
            ['fileReservedTime', '池 B retention_ms（小时 × 3,600,000）', '由 60s 后台 Retention 清扫任务自动裁剪旧段'],
          ],
        },
      },
      {
        heading: '官方 SDK 实机验证（Java 5.1.4 / SpringBoot Starter 2.3.1 / Go v2.1.2）',
        paragraphs: [
          '存量 `DefaultMQProducer`、`DefaultMQPushConsumer`、`TransactionMQProducer`、`RocketMQTemplate`（`@RocketMQMessageListener`）及 `apache/rocketmq-client-go/v2` 只需将 `namesrvAddr` 指向 AetherMQ `:9876` 即可零代码改造直连：',
        ],
        code: {
          label: 'Java / Spring Boot — application.yml 与注解消费',
          body: `rocketmq:
  name-server: 127.0.0.1:9876
  producer:
    group: orders-prod-grp

// 零改代码使用 @RocketMQMessageListener（服务端 48B .cqi 64-bit tag_hash 零载荷预过滤）
@RocketMQMessageListener(
  topic = "orders",
  consumerGroup = "orders-cons-grp",
  selectorExpression = "PAY || VIP"
)
public class OrderListener implements RocketMQListener<String> {
  public void onMessage(String body) { /* ... */ }
}`,
        },
      },
      {
        heading: '核心企业语义与三向零拷贝互通',
        bullets: [
          'Tag 零载荷预过滤 + SQL-92 过滤：池 B 48 字节 `.cqi` 索引内置 64 位 `tag_hash`，不匹配消息无需读取磁盘 `.slog` 载荷即可跳过；SQL-92 过滤原生复用零拷贝 `Selector`。',
          '18 档固定延迟 + 任意毫秒定时：同时支持经典 18 档延迟等级（`1s ~ 2h`）与 RocketMQ 5.0 `TIMER_DELIVER_MS` 任意时间戳精准定时投递。',
          'Half-Message 半消息事务与主动回查：半消息隐藏持久化于 `ClusterStateStore`，返回标准 32 位 Hex `OffsetMsgId`，活跃连接每 2s 主动下行推送 `CHECK_TRANSACTION_STATE(39)` 回查，超 15 次自动回滚。',
          '顺序队列锁、`%RETRY%` 与 `%DLQ%` 一键重投：支持 60s 租约 `LOCK_BATCH_MQ(41)` / `UNLOCK_BATCH_MQ(42)`、自动退避重试与死信转存，并提供 `POST /api/v1/rocketmq/dlq/replay` 及管控台 RocketMQ 5.x 透镜一键重投。',
          'RocketMQ ↔ Kafka ↔ AMQP Stream 三向互通：三大流协议共享同一池 B `StreamLogStore`，RocketMQ 写入的业务事件可被 Kafka 消费组或 AMQP Stream 零拷贝直接消费。',
        ],
      },
      {
        heading: 'HMAC-SHA1 ACL、TLS 1.3 与内置压测',
        code: {
          label: 'Shell — 100 Topic 并发压测与死信一键重投',
          body: `# 内置 RocketMQ Remoting SEND_MESSAGE_V2 压测工具
aether bench-rocketmq --addr 127.0.0.1:9876 --workers 4 --topics 100 --queues 16 --size 1024 --duration 10

# 一键重投 %DLQ% 死信消息回业务 Topic
curl -X POST http://127.0.0.1:9443/api/v1/rocketmq/dlq/replay \\
  -H 'Content-Type: application/json' \\
  -d '{"group":"orders-cons-grp","target_topic":"orders","max_count":500}'`,
        },
      },
    ],
    callout: {
      tone: 'tip',
      title: '企业级 POC 108/108（100%）满分通关',
      body: 'RocketMQ（58/58）与 Kafka（50/50）两份完整企业级 POC 非性能功能测试矩阵已 100% 实机通关，同时池 A 队列 WAL 保持 0% 性能回归。',
    },
  },

  'kubernetes-helm': {
    slug: 'kubernetes-helm',
    category: 'operations',
    title: 'Kubernetes Helm 集群部署、滚动升级与全链路轨迹',
    description:
      '使用生产级 Helm Chart 部署 3 节点 Multi-Raft AetherMQ 集群，实现 PVC 在线扩容、零停机滚动升级与回退、同城双活 aether mirror 以及 <1ns 零开销跨协议消息轨迹追踪。',
    lead:
      '面向容器云与物理机双形态的标准化生产交付体系：开箱提供 Helm StatefulSet、PVC 在线扩容、SHA-256 升级前热备份、零停机 Raft 让主脚本及运行时热切换的跨协议全链路消息轨迹。',
    sections: [
      {
        heading: '1. 生产级 Kubernetes Helm 部署（deploy/helm/aethermq）',
        paragraphs: [
          '内置 Helm Chart 默认编排 3 节点 Multi-Raft `StatefulSet`（`OrderedReady`），集成 Headless 节点发现、`PodDisruptionBudget`（`minAvailable: 2`）、全 10 协议端口暴露、可选 `broker.conf` ConfigMap 挂载，并在 `preStop` 钩子自动执行 Raft `step-down` 实现零停机优雅下线。',
        ],
        code: {
          label: 'Shell — 一键安装 3 节点集群与 PVC 在线扩容',
          body: `# 一键安装 3 节点 Multi-Raft 高可用集群
helm install aethermq ./deploy/helm/aethermq \\
  --namespace messaging --create-namespace \\
  --set persistence.storageClassName=gp3 \\
  --set persistence.size=200Gi \\
  --set auth.existingSecret=aethermq-auth

# 存储卷在线扩容（需 StorageClass 开启 allowVolumeExpansion: true，零重启生效）
for i in 0 1 2; do
  kubectl patch pvc "data-aethermq-\${i}" -n messaging \\
    -p '{"spec":{"resources":{"requests":{"storage":"500Gi"}}}}'
done`,
        },
      },
      {
        heading: '2. 零停机滚动升级与一键回退剧本',
        paragraphs: [
          '通过 `deploy/rolling-upgrade.sh` 与 `deploy/rollback.sh` 同时支持 Kubernetes（`--mode k8s`）与物理机/Systemd（`--mode systemd`）。升级前自动触发 SHA-256 校验热备份（`aether ctl backup`），逐节点调用 `POST /api/v1/cluster/step-down` 迁移 Leader 后平滑重启，并自动验证健康度与 Raft 仲裁收敛。',
        ],
        code: {
          label: 'Shell — 零停机滚动升级与一键回退',
          body: `# Kubernetes 原子滚动升级
./deploy/rolling-upgrade.sh --mode k8s --release aethermq --namespace messaging --image-tag 1.1.0

# 物理机 / Systemd 多节点零停机滚动升级
./deploy/rolling-upgrade.sh --mode systemd \\
  --new-bin ./aether \\
  --nodes "10.0.0.1:9443,10.0.0.2:9443,10.0.0.3:9443" \\
  --user admin --pass "$AETHER_ADMIN_PASS"

# 一键回退（支持 Helm 回滚或历史二进制 + SHA-256 备份恢复）
./deploy/rollback.sh --mode k8s --release aethermq --namespace messaging`,
        },
      },
      {
        heading: '3. 零开销跨协议消息全链路轨迹（<1 ns 原子绕过）',
        paragraphs: [
          '内置有界 10,000 条环形轨迹引擎 `TraceEngine`，完整记录 Kafka、RocketMQ 与 REST 的 `PRODUCE → STORE → CONSUME → REPLAY` 全生命周期时间轴。默认关闭时仅执行单条 Relaxed `AtomicBool` 读取（`<1 ns`，零堆分配、零锁竞争），支持随时通过 REST API 或 Web 控制台热开启与关闭。',
        ],
        code: {
          label: 'Shell — 热开启消息轨迹、查询时间轴与 Kafka DLT 重投',
          body: `# 运行时热开启消息轨迹（也支持启动参数 --enable-trace）
curl -X POST http://127.0.0.1:9443/api/v1/trace/config \\
  -H 'Content-Type: application/json' -d '{"enabled":true}'

# 按业务 Key 或 MsgId 查询跨协议全链路时间轴
curl "http://127.0.0.1:9443/api/v1/trace?key=ord-99&topic=orders&limit=50"

# 一键重投 Kafka 死信主题 (DLT) 并完整保留原 Key 与 Headers
curl -X POST http://127.0.0.1:9443/api/v1/kafka/dlt/replay \\
  -H 'Content-Type: application/json' \\
  -d '{"dlt_topic":"orders.DLT","target_topic":"orders","max_count":500}'`,
        },
      },
      {
        heading: '4. 多条带分片池 B 扩展与双池回归压测脚本',
        bullets: [
          '多条带分片池 B（`--stream-stripes`）：支持将 `(topic, partition)` 哈希映射至 `1..32` 个独立 `.slog` 顺序写入条带（全新目录自动对齐 `--shards`），彻底消除 64 分区高并发下的全局写锁竞争。',
          '内置同城双活 `aether mirror`：单引擎同时同步池 B Streams（Kafka/RocketMQ/AMQP Stream）与池 A Queues，内置原子 Checkpoint 断点与 `x-aether-mirror-origin` 防回环头。',
          '一键双池压测套件（`scripts/bench-pool-a-b.sh`）：在 Linux NVMe 实机一键校验池 A AMQP 0-9-1 零回归，并连续压测池 B Kafka（`bench-kafka`）与 RocketMQ（`bench-rocketmq`）100 Topic 并发扩展。',
        ],
      },
    ],
    callout: {
      tone: 'info',
      title: '池 A 队列引擎 0% 性能回归红线',
      body: '消息轨迹（`<1 ns` 绕过）、多条带池 B 与跨中心镜像均与池 A 队列 WAL（`WalEngine`）物理隔离，完整保留 AetherWire 1,508 万/s 与 AMQP 0-9-1 285 万/s 的极限性能。',
    },
  },
};
