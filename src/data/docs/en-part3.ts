import type { DocContent } from './types';

export const DOCS_EN_PART3: Record<string, DocContent> = {
  rocketmq: {
    slug: 'rocketmq',
    category: 'protocols',
    title: 'Apache RocketMQ 4.x / 5.x Drop-in Migration',
    description:
      'Run native Apache RocketMQ Java 5.1.4, SpringBoot Starter 2.3.1, and Go v2.1.2 clients against AetherMQ with single-port NameServer + Broker, broker.conf compatibility, Half-Message transactions, and 3-way Kafka interop.',
    lead:
      'Replace multi-process NameServer + Broker + Controller JVM clusters with a single zero-GC Rust binary. AetherMQ natively speaks RocketMQ Remoting on :9876 (and TLS :9877), mounts topics directly on Pool B StreamLogStore, and passes official Java, SpringBoot, and Go SDKs unmodified.',
    sections: [
      {
        heading: 'Single-Port NameServer + Broker Launch & broker.conf Compatibility',
        paragraphs: [
          'Unlike traditional Apache RocketMQ deployments requiring separate NameServer, Broker, and Dledger/Controller JVM nodes, AetherMQ embeds NameServer routing and Broker Remoting on a single port (`--rocketmq-bind 0.0.0.0:9876`) with optional TLS 1.3 (`--rocketmq-tls-bind 0.0.0.0:9877`). You can also pass an existing RocketMQ `broker.conf` directly via `--rocketmq-conf`.',
        ],
        code: {
          label: 'Shell — Launch RocketMQ + Kafka Shared Pool B with broker.conf',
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
          headers: ['broker.conf Key', 'AetherMQ Mapping', 'Behavior'],
          rows: [
            ['brokerClusterName / brokerName', 'RocketMqBrokerState metadata', 'Returned in GET_ROUTEINFO_BY_TOPIC (105) & Cluster Info (106)'],
            ['listenPort', 'Default --rocketmq-bind port', 'Used automatically if --rocketmq-bind is not explicitly set'],
            ['flushDiskType', 'SYNC_FLUSH → sync / ASYNC_FLUSH → async', 'Controls Pool B .slog & ClusterStateStore fdatasync mode'],
            ['maxMessageSize', 'Raises --max-message-bytes ceiling', 'Supports up to 256 MiB wire frames'],
            ['fileReservedTime', 'Pool B retention_ms (hours × 3,600,000)', 'Enforced by 60s background retention sweep'],
          ],
        },
      },
      {
        heading: 'Verified Official SDKs (Java 5.1.4, SpringBoot Starter 2.3.1, Go v2.1.2)',
        paragraphs: [
          'Point existing `DefaultMQProducer`, `DefaultMQPushConsumer`, `TransactionMQProducer`, `RocketMQTemplate` (`@RocketMQMessageListener`), or `apache/rocketmq-client-go/v2` straight at `127.0.0.1:9876` with zero code changes:',
        ],
        code: {
          label: 'Java / Spring Boot — application.yml + Listener',
          body: `rocketmq:
  name-server: 127.0.0.1:9876
  producer:
    group: orders-prod-grp

// Zero-change @RocketMQMessageListener with server-side 64-bit tag_hash filtering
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
        heading: 'Enterprise Semantics & 3-Way Zero-Copy Interop',
        bullets: [
          'Zero-Payload Tag Pre-Filter + SQL-92: Pool B 48-byte `.cqi` entries embed a 64-bit `tag_hash`, skipping non-matching messages without reading `.slog` disk payloads; SQL-92 filters (`amount > 50 AND region = \'SH\'`) reuse AetherMQ\'s native zero-copy `Selector`.',
          '18 Standard Delay Levels + Arbitrary ms Timer: Supports classic `DELAY=1..18` (1s–2h) and RocketMQ 5.0 `TIMER_DELIVER_MS` arbitrary millisecond scheduling.',
          'Half-Message Transactions with Active Check: Stages prepared half-messages invisibly in `ClusterStateStore`, emits standard 32-hex `OffsetMsgId`, pushes active `CHECK_TRANSACTION_STATE (39)` over live producer TCP connections, and auto-rolls back after 15 failed checks.',
          'Orderly Locks, `%RETRY%` & 1-Click `%DLQ%` Replay: Implements 60s-lease `LOCK_BATCH_MQ (41)` / `UNLOCK_BATCH_MQ (42)`, automatic `%RETRY%<group>` backoff, `%DLQ%<group>` routing, and 1-click replay via `POST /api/v1/rocketmq/dlq/replay` or the Console RocketMQ 5.x Lens.',
          'RocketMQ ↔ Kafka ↔ AMQP Stream Interop: Because all three mount on the same Pool B `StreamLogStore`, messages produced by RocketMQ SDKs can be consumed directly by Kafka consumers or AMQP `x-queue-type=stream` clients with zero external bridges.',
        ],
      },
      {
        heading: 'HMAC-SHA1 ACL, TLS 1.3 & Built-In Benchmark',
        code: {
          label: 'Shell — Benchmark 100 RocketMQ Topics on Sharded Pool B',
          body: `# Built-in RocketMQ Remoting SEND_MESSAGE_V2 benchmark
aether bench-rocketmq --addr 127.0.0.1:9876 --workers 4 --topics 100 --queues 16 --size 1024 --duration 10

# Replay dead-lettered messages back to the main topic
curl -X POST http://127.0.0.1:9443/api/v1/rocketmq/dlq/replay \\
  -H 'Content-Type: application/json' \\
  -d '{"group":"orders-cons-grp","target_topic":"orders","max_count":500}'`,
        },
      },
    ],
    callout: {
      tone: 'tip',
      title: '100% Enterprise POC Verified (58/58 RocketMQ + 50/50 Kafka)',
      body: 'Every functional test case across both RocketMQ and Kafka enterprise POC matrices has been verified with official Java, SpringBoot, Go, and Python SDKs while maintaining 0% regression on Pool A Queue WAL.',
    },
  },

  'kubernetes-helm': {
    slug: 'kubernetes-helm',
    category: 'operations',
    title: 'Kubernetes Helm Chart, Rolling Upgrades & Message Trace',
    description:
      'Deploy a 3-node Multi-Raft AetherMQ cluster on Kubernetes with online PVC expansion, zero-downtime rolling upgrades/rollbacks, active-active aether mirror, and <1ns zero-overhead cross-protocol Message Trace.',
    lead:
      'Operate production AetherMQ clusters declaratively on Kubernetes or bare-metal Linux with zero-downtime Raft leader step-down, online PVC volume resizing, SHA-256 pre-upgrade backups, and real-time cross-protocol message tracing.',
    sections: [
      {
        heading: '1. Production Kubernetes Helm Deployment (`deploy/helm/aethermq`)',
        paragraphs: [
          'The built-in Helm chart deploys a 3-node Multi-Raft `StatefulSet` (`OrderedReady`) with headless peer discovery, a `PodDisruptionBudget` (`minAvailable: 2`), all 10 protocol ports, optional `broker.conf` ConfigMap mounting, and automatic `preStop` Raft leader step-down.',
        ],
        code: {
          label: 'Shell — Install 3-Node HA Cluster & Expand PVC Online',
          body: `# Install 3-node Multi-Raft HA cluster
helm install aethermq ./deploy/helm/aethermq \\
  --namespace messaging --create-namespace \\
  --set persistence.storageClassName=gp3 \\
  --set persistence.size=200Gi \\
  --set auth.existingSecret=aethermq-auth

# Online PVC volume expansion (zero downtime with allowVolumeExpansion: true)
for i in 0 1 2; do
  kubectl patch pvc "data-aethermq-\${i}" -n messaging \\
    -p '{"spec":{"resources":{"requests":{"storage":"500Gi"}}}}'
done`,
        },
      },
      {
        heading: '2. Zero-Downtime Rolling Upgrade & Instant Rollback',
        paragraphs: [
          'Both Kubernetes (`--mode k8s`) and Bare-Metal/Systemd (`--mode systemd`) clusters are automated via `deploy/rolling-upgrade.sh` and `deploy/rollback.sh`. Before upgrading any node, the script runs a SHA-256 verified hot backup (`aether ctl backup`), transfers all Raft leaders off the target node (`POST /api/v1/cluster/step-down`), swaps the binary/image, and verifies `/api/v1/stats` & Multi-Raft quorum convergence.',
        ],
        code: {
          label: 'Shell — Rolling Upgrade & Instant Rollback',
          body: `# Kubernetes atomic rolling upgrade
./deploy/rolling-upgrade.sh --mode k8s --release aethermq --namespace messaging --image-tag 1.1.0

# Bare-metal / Systemd cluster rolling upgrade
./deploy/rolling-upgrade.sh --mode systemd \\
  --new-bin ./aether \\
  --nodes "10.0.0.1:9443,10.0.0.2:9443,10.0.0.3:9443" \\
  --user admin --pass "$AETHER_ADMIN_PASS"

# Instant rollback (Helm or archived binary + SHA-256 backup restore)
./deploy/rollback.sh --mode k8s --release aethermq --namespace messaging`,
        },
      },
      {
        heading: '3. Zero-Overhead Cross-Protocol Message Trace (<1 ns Bypass)',
        paragraphs: [
          'Track the complete `PRODUCE → STORE → CONSUME → REPLAY` lifecycle across Kafka, RocketMQ, and REST inside a bounded 10,000-event ring buffer. Tracing starts `OFF` by default using a single relaxed `AtomicBool` load (`<1 ns` bypass, zero allocations on hot paths) and can be toggled live at runtime without restarting the broker.',
        ],
        code: {
          label: 'Shell — Live Trace Toggle & Timeline Query',
          body: `# Enable tracing live at runtime (or start with --enable-trace)
curl -X POST http://127.0.0.1:9443/api/v1/trace/config \\
  -H 'Content-Type: application/json' -d '{"enabled":true}'

# Query chronological timeline by business Key or MsgId
curl "http://127.0.0.1:9443/api/v1/trace?key=ord-99&topic=orders&limit=50"

# Replay Kafka Dead-Letter Topic (DLT) with preserved keys & headers
curl -X POST http://127.0.0.1:9443/api/v1/kafka/dlt/replay \\
  -H 'Content-Type: application/json' \\
  -d '{"dlt_topic":"orders.DLT","target_topic":"orders","max_count":500}'`,
        },
      },
      {
        heading: '4. Sharded Pool B Scaling & Active-Active Geo-Mirror',
        bullets: [
          'Multi-Stripe Pool B (`--stream-stripes`): Partitions deterministically hash across independent `.slog` writer stripes (`1..32`, automatically matching `--shards` on fresh data directories) for linear multi-core scaling across 64+ partitions.',
          'Built-In `aether mirror`: Replicates both Pool B Streams (Kafka/RocketMQ/AMQP Stream) and Pool A Queues across regions with atomic JSON checkpoints and `x-aether-mirror-origin` active-active loop prevention.',
          'Dual-Pool Benchmark Suite (`scripts/bench-pool-a-b.sh`): Run one script on Linux NVMe servers to verify Pool A AMQP 0-9-1 regression alongside Pool B Kafka (`bench-kafka`) and RocketMQ (`bench-rocketmq`) 100-topic scaling.',
        ],
      },
    ],
    callout: {
      tone: 'info',
      title: 'Zero Performance Regression Guarantee',
      body: 'Message Trace (`<1 ns` atomic bypass), Sharded Pool B StreamLog, and Active-Active Mirror never touch Pool A Queue WAL (`WalEngine`) hot paths—preserving full 15.08M msg/s AetherWire and 2.85M msg/s AMQP 0-9-1 performance.',
    },
  },
};
