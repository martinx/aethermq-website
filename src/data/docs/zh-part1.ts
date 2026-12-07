import type { DocContent } from './types';

export const DOCS_ZH_PART1: Record<string, DocContent> = {
  quickstart: {
    slug: 'quickstart',
    category: 'getting-started',
    title: '60 秒快速上手',
    description:
      '下载并启动单二进制 AetherMQ（aether），60 秒内完成 AMQP、MQTT、REST 跨协议收发，并打开内置 Web 管控台与 SSH TUI。',
    lead:
      'AetherMQ 以单一静态二进制文件（`aether`）交付，无 JVM、无 Erlang 虚拟机、无外部 ZooKeeper/etcd 依赖。一分钟启动即可直接接入您现有的微服务、IoT 设备或队列客户端。',
    sections: [
      {
        heading: '1. 启动第一个 Broker 实例',
        paragraphs: [
          '获取对应架构的发行二进制（Linux x86_64/aarch64 或 macOS Apple Silicon）后，直接运行 `aether serve`。默认 `:5672` 单端口自动识别 AMQP 0-9-1、AMQP 1.0、MQTT 3.1.1/5.0、STOMP 1.2、OpenWire 与 AetherWire v1，`:9443` 内置 Web 管控台、REST v1、Prometheus `/metrics`、SSE 与 AI MCP。',
        ],
        code: {
          label: 'Shell — 启动 AetherMQ',
          body: `chmod +x ./aether
./aether serve \\
  --shards 4 \\
  --data-dir ./aether-data \\
  --sync-mode async \\
  --bind 0.0.0.0:5672 \\
  --mqtt-bind 0.0.0.0:1883 \\
  --kafka-bind 0.0.0.0:9092 \\
  --rest-bind 0.0.0.0:9443 \\
  --max-connections 10000

# 查看运行状态与启动期内核 Preflight 自检报告
curl -s http://127.0.0.1:9443/api/v1/system | jq '{preflight, preflight_auto_fixes, preflight_warnings}'`,
        },
        callout: {
          type: 'tip',
          title: '启动期自动内核自检与修复',
          text: '`aether serve` 启动时会自动检测并在允许范围内自动拉高 Soft `RLIMIT_NOFILE`，若容器 `memlock`、`seccomp` 拦截 `io_uring` 或 `somaxconn` 偏低，会立即输出结构化告警与一键修复命令。',
        },
      },
      {
        heading: '2. 10 秒完成 REST 发布、无损浏览与消费',
        paragraphs: [
          '队列支持首次发布自动创建，也可以通过 REST、AMQP 或 `aether ctl` 预先声明。使用 `curl` 立即体验发布、无损浏览（Browse）与消费：',
        ],
        code: {
          label: 'Shell — 发布 / 浏览 / 消费',
          body: `# 1. 发布一条 JSON 消息（附带优先级头）
curl -s -X POST http://127.0.0.1:9443/api/v1/queues/orders.new/messages \\
  -H "Content-Type: application/json" \\
  -H "X-Aether-Priority: 7" \\
  -d '{"order_id":"ORD-9001","amount":199.5}'

# 2. 无损浏览（查看队列内容但不出队）
curl -s "http://127.0.0.1:9443/api/v1/queues/orders.new/browse?limit=5" | jq

# 3. 消费一条消息（支持 wait_ms 长轮询）
curl -s -X DELETE "http://127.0.0.1:9443/api/v1/queues/orders.new/messages?wait_ms=1000" | jq`,
        },
      },
      {
        heading: '3. 验证跨协议互通（MQTT → AMQP 零拷贝）',
        paragraphs: [
          '全 10 种协议共享同一个零拷贝核心引擎。IoT 设备通过 MQTT 上报的数据，无需部署任何外部桥接组件，后端即可通过 RabbitMQ/AMQP 客户端或 REST 直接消费与排查：',
        ],
        code: {
          label: 'Shell — 跨协议发布与接入验证',
          body: `# 通过 MQTT 5.0 发布消息
mosquitto_pub -h 127.0.0.1 -p 1883 -V mqttv5 -t "orders/new" -m '{"device":"gw-01","temp":24.3}'

# 使用标准 Python Pika (AMQP 0-9-1) 零改造接入 :5672
python3 -c "
import pika
conn = pika.BlockingConnection(pika.ConnectionParameters('127.0.0.1', 5672))
ch = conn.channel()
ch.queue_declare(queue='orders.new', durable=True)
ch.basic_publish(exchange='', routing_key='orders.new', body=b'hello from AMQP')
conn.close()
"`,
        },
      },
      {
        heading: '4. 打开内置 Web 管控台与 SSH TUI',
        paragraphs: [
          '无需额外安装插件或搭建外部监控套件即可获得开箱即用的生产可观测性：',
        ],
        bullets: [
          'Web 管控台（`http://127.0.0.1:9443/console`）：包含 10 大运维模块——实时大盘、Preflight 告警横幅、队列浏览器、在线收发测试、MQTT 透镜、API Token 管理、审计回滚与集群拓扑。',
          'SSH 终端监控（`./aether top --url http://127.0.0.1:9443`）：纯终端实时查看吞吐、P99 延迟、队列深度、RSS 内存与自检告警。',
          '脚本化 CLI（`./aether ctl queues` / `./aether ctl stats`）：适合 CI/CD 与自动化运维脚本直接集成。',
        ],
        callout: {
          type: 'note',
          title: '下一步建议',
          text: '准备上生产环境？建议依次阅读「部署安装与内核自检调优」和「账号认证、API Token、JWT、ACL 与限流」，切勿在公网 `0.0.0.0` 下以匿名模式运行生产 Broker。',
        },
      },
    ],
  },

  installation: {
    slug: 'installation',
    category: 'getting-started',
    title: '部署安装与内核自检调优',
    description:
      'Linux systemd、Docker 与 Kubernetes StatefulSet 生产部署最佳实践，以及 AetherMQ 启动期 OS/内核 Preflight 自检与修复指南。',
    lead:
      '在默认 Docker 或 Ubuntu 环境下，容器 Soft `nofile` 仅 1024、`memlock` 仅 64 KiB、默认 seccomp 会拦截 `io_uring`，直到高并发建连才暴露故障。AetherMQ 在启动阶段自动完成 7 项内核自检，能自动修的自动修，不能自动修的直接给出修复命令。',
    sections: [
      {
        heading: '支持平台与内核要求',
        table: {
          headers: ['部署环境', 'CPU 架构', '推荐内核版本', '特性说明'],
          rows: [
            ['Linux 生产环境（物理机 / 云主机）', 'x86_64、aarch64', 'Linux 5.10+ (io_uring)', '启用 Registered-Buffer io_uring WAL 与全速零拷贝网络'],
            ['Docker / Kubernetes StatefulSet', 'linux/amd64、linux/arm64', '宿主机 Linux 5.10+', '挂载本地 NVMe PVC，配置 ulimit 与 io_uring seccomp 策略'],
            ['macOS 本地开发评估', 'Apple Silicon (aarch64)', 'macOS 13+', 'kqueue + POSIX WAL 兼容模式，完整支持全部 10 协议'],
          ],
        },
      },
      {
        heading: 'Docker 生产级启动命令',
        paragraphs: [
          '通过以下参数解锁文件句柄、锁定内存、TCP 全连接队列与 `io_uring` 系统调用，避免容器默认限制拖慢 WAL 与建连速度：',
        ],
        code: {
          label: 'Shell — 生产调优版 Docker 启动',
          body: `docker run -d --name aethermq \\
  --ulimit nofile=262144:524288 \\
  --ulimit memlock=-1:-1 \\
  --sysctl net.core.somaxconn=65535 \\
  --sysctl net.ipv4.ip_local_port_range="1024 65535" \\
  --security-opt seccomp=unconfined \\
  -v /mnt/nvme/aether-data:/var/lib/aether \\
  -v /etc/aether/aether.json:/etc/aether/aether.json:ro \\
  -p 5672:5672 -p 1883:1883 -p 9092:9092 -p 9443:9443 \\
  aethermq/aether:1.0 serve \\
    --shards 4 \\
    --data-dir /var/lib/aether \\
    --sync-mode sync \\
    --bind 0.0.0.0:5672 \\
    --mqtt-bind 0.0.0.0:1883 \\
    --kafka-bind 0.0.0.0:9092 \\
    --rest-bind 0.0.0.0:9443 \\
    --auth-required \\
    --config /etc/aether/aether.json`,
        },
      },
      {
        heading: 'Linux systemd 服务模板',
        code: {
          label: '/etc/systemd/system/aethermq.service',
          body: `[Unit]
Description=AetherMQ High-Performance Multi-Protocol Message Broker
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=aether
Group=aether
ExecStart=/usr/local/bin/aether serve --shards 4 --data-dir /var/lib/aether --config /etc/aether/aether.json --auth-required
Restart=on-failure
RestartSec=2s
LimitNOFILE=524288
LimitMEMLOCK=infinity
OOMScoreAdjust=-500

[Install]
WantedBy=multi-user.target`,
        },
      },
      {
        heading: '启动期 7 项 OS/内核自检（Preflight Checks）',
        paragraphs: [
          '所有自检结果除打印结构化日志外，还会暴露在 `GET /api/v1/system` 与 `GET /api/v1/stats` 的 `preflight_warnings` 字段中，并在 Web 管控台顶部与 `aether top` 状态栏以黄色可展开横幅直观提示运维：',
        ],
        table: {
          headers: ['自检项', '自动修复 / 告警阈值', '推荐修复命令'],
          rows: [
            ['RLIMIT_NOFILE', '自动将 soft 拉高至 min(hard, 262144)；若仍 < max_connections + 1024 则告警', '--ulimit nofile=262144:524288 或 LimitNOFILE=524288'],
            ['RLIMIT_MEMLOCK 与 io_uring', '检测 Linux seccomp 拦截 EPERM 或 memlock 不足导致降级 POSIX', '配置允许 io_uring_setup/enter/register + --ulimit memlock=-1:-1'],
            ['net.core.somaxconn', '< 4096（或万级连接场景 < 16384）触发 WARN', '--sysctl net.core.somaxconn=65535'],
            ['ip_local_port_range', '可用临时端口数 < 30000 提示客户端/集群多连瓶颈', '--sysctl net.ipv4.ip_local_port_range="1024 65535"'],
            ['内存预算与 Swap', '--memory-mb 超过容器 cgroup/宿主机内存 85% 或开启 Swap 触发告警', '合理调低 --memory-mb，低延迟生产环境执行 swapoff -a'],
            ['数据目录磁盘与文件系统', '剩余磁盘空间不足或在 overlayfs 上启用 sync WAL 触发告警', '挂载独立本地 NVMe 卷或 K8s Local PV'],
            ['安全基线与 TLS 证书有效期', '未启 RBAC 且监听 0.0.0.0，或 TLS 证书剩余有效期 < 30 天', '开启 PBKDF2/Token RBAC 并及时轮换证书'],
          ],
        },
        callout: {
          type: 'warn',
          title: '切勿在容器 overlayfs 上运行 Sync WAL',
          text: '容器联合文件系统（overlayfs）存在严重写放大，会使 `fdatasync` 延迟暴涨 5–20 倍。生产环境请务必为 `--data-dir` 挂载独立 NVMe 卷或本地直通块存储。',
        },
      },
    ],
  },

  architecture: {
    slug: 'architecture',
    category: 'architecture',
    title: 'Shared-Nothing 架构与冷热分层',
    description:
      '深入剖析 AetherMQ 如何基于纯 Rust Shared-Nothing 引擎、零拷贝扇出与 io_uring 实现 15.08M/s 峰值吞吐与 104.5 MiB 极低内存占用。',
    lead:
      '传统消息队列常受限于 JVM GC 停顿、Erlang 进程邮箱拷贝或全局锁争用。AetherMQ 采用纯 Rust 原生 Shared-Nothing 架构、引用计数零拷贝载荷与 Linux `io_uring` 异步存储引擎，从根源消除尾延迟抖动。',
    sections: [
      {
        heading: '核心架构支柱',
        bullets: [
          '零拷贝载荷扇出（Zero-Copy `Bytes`）：入站报文切分为不可变引用计数切片，向 10,000 个 MQTT/AMQP 订阅者广播同一消息时完全零载荷内存拷贝。',
          '单端口协议自识别（Auto-Sniff）：`:5672` 监听端口在建连首包 `<50 ns` 内嗅探前 4–8 字节魔数，直接路由至 AMQP 0-9-1 / AMQP 1.0 / MQTT 5 / STOMP / OpenWire / AetherWire 原生状态机。',
          '向量化批量写与写合并：高并发出站帧自动聚合为向量写（`writev` / `io_uring`），显著降低系统调用开销。',
          '空闲连接缓冲自动收缩：静默的 IoT/MQTT 连接自动将读写缓冲收缩至约 `~2 KiB` RSS，10 万在线设备仅占用极少内存。',
        ],
      },
      {
        heading: '统一内核与五层数据流',
        paragraphs: [
          '所有 9 种协议均为零拷贝薄适配层，统一落盘与路由至同一核心引擎。无论消息由哪种协议写入，均原生具备 0–9 优先级、TTL 过期、死信交换机（DLX）、延迟投递、消息分组（`JMSXGroupID`）、SQL-92 选择器过滤与无损 Browse 能力。',
        ],
        table: {
          headers: ['架构层级', '核心职责', '关键性能特性'],
          rows: [
            ['协议接入边缘层', 'TLS 1.3/mTLS 卸载、单端口嗅探、认证鉴权与无锁限流', '每主体原子令牌桶，热路径零互斥锁争用'],
            ['路由与过滤核心', 'AMQP 全类型 Exchange、O(depth) MQTT 前缀树、SQL-92 表达式求值', '微秒级精准路由，彻底消除通配符全表扫描'],
            ['热队列与在途管理', '内存优先级/FIFO 索引、在途消息追踪、RAII 异常断连自动回收', '消费者异常断开自动释放并重投在途消息，零泄漏'],
            ['WAL 与 Multi-Raft 持久层', 'Linux io_uring 注册缓冲 WAL + 3/5 节点 Multi-Raft 复制', '4.41M/s Async WAL；186 ms 自动选主切换'],
            ['冷热分层卸载（Cold Offload）', '按水位自动将积压分片异步卸载至 S3/MinIO 或 PostgreSQL', 'TB 级消息积压下依然保持百兆级平稳 RSS'],
          ],
        },
      },
      {
        heading: '透明冷热分层（S3 / MinIO / PostgreSQL）',
        paragraphs: [
          '当下游消费者故障数小时导致海量积压时，传统内存型 MQ 容易触发 OOM。AetherMQ 会监控 `--memory-mb` 内存高水位，自动将已封存的历史分片异步卸载到对象存储（S3/MinIO）或 PostgreSQL，仅在内存中保留轻量索引；当消费者恢复追赶时透明预取回读，业务零感知。',
        ],
        code: {
          label: 'aether.json — 冷存储卸载配置示例',
          body: `{
  "storage": {
    "memory_limit_mb": 4096,
    "offload_high_watermark_pct": 75,
    "cold_tier": {
      "backend": "s3",
      "bucket": "aether-cold-segments",
      "endpoint": "https://s3.internal.corp",
      "prefix": "prod-cluster-a/",
      "segment_size_mb": 64
    }
  }
}`,
        },
        callout: {
          type: 'note',
          title: '实测基准场景说明（4 vCPU · 256B 载荷）',
          text: 'AetherWire Peak RAM 实测 15.08M msg/s（Batch64 UDS）/ 12.87M msg/s（TCP）；AMQP 0-9-1 开启 Publisher Confirm 实测 2.85M msg/s（同硬件为 RabbitMQ 的 66×），满载内存仅 104.5 MiB RSS。',
        },
      },
    ],
  },

  durability: {
    slug: 'durability',
    category: 'architecture',
    title: '持久性分级与容量规划',
    description:
      '全面对比 Transient RAM、Async WAL、Sync fdatasync 与 Multi-Raft 四级持久性配置，附生产容量估算公式与 aether.json 模板。',
    lead:
      '不同业务对吞吐、延迟与零丢失的诉求截然不同。AetherMQ 提供清晰可控的四级持久性配置，让架构师在金融级强一致与千万级极速内存总线之间精准权衡。',
    sections: [
      {
        heading: '四级持久性模式对比',
        table: {
          headers: ['持久性等级', '写入路径', '4 vCPU 实测吞吐', '故障保障级别', '适用业务场景'],
          rows: [
            ['1. Transient（纯内存）', '零拷贝内存环形队列', '15.08M/s UDS · 12.87M/s TCP', '最高速度，进程宕机后不保留', '行情广播、实时监控指标、瞬态 IoT 心跳'],
            ['2. Async WAL（异步刷盘）', 'io_uring 顺序追加 + 周期落盘', '4.41M/s（256B 批量）', '进程重启不丢；断电存在毫秒级窗口', '高并发日志、点击流、可重放事件总线'],
            ['3. Sync WAL（组提交同步落盘）', '组提交 fdatasync 完成后返回 ACK', '180K–650K/s（取决于 NVMe）', '已确认消息在单机宕机后零丢失', '订单交易、Webhook、单节点持久化业务'],
            ['4. Multi-Raft 多数派强一致', '多数派 Raft 日志同步 + Sync WAL', '120K–420K/s（3 节点本地 NVMe）', '单节点/单可用区故障零丢失（RPO = 0）', '支付清算、银行核心、关键 ERP 系统'],
          ],
        },
      },
      {
        heading: '容量规划核心公式',
        paragraphs: [
          '在生产上线前，可按以下工程公式快速评估节点内存与 NVMe 磁盘需求：',
        ],
        bullets: [
          '并发连接内存：`连接数 × 4 KiB`（静默 MQTT 自动收缩至 `~2 KiB`；高吞吐活跃 AMQP/Kafka 连接约 `16–32 KiB`）。10 万静默 IoT 设备连接开销仅约 `250 MiB`。',
          '热消息积压内存：`积压条数 × (平均消息字节 + 128 B 元数据) × 1.25`。建议将 `--memory-mb` 设为容器内存上限的 65%–75%，为操作系统页缓存与冷热卸载留足余量。',
          'WAL 磁盘空间：`峰值写入速率(MB/s) × 保留时长(秒) × 1.35`（含帧头与整理冗余），并始终保留至少 `20%` 空闲 NVMe 空间。',
        ],
      },
      {
        heading: '生产级 aether.json 配置模板',
        code: {
          label: '/etc/aether/aether.json — 生产均衡模板',
          body: `{
  "node_id": 1,
  "listeners": {
    "unified": "0.0.0.0:5672",
    "mqtt": "0.0.0.0:1883",
    "kafka": "0.0.0.0:9092",
    "ibmmq": "0.0.0.0:1414",
    "rest": "0.0.0.0:9443"
  },
  "durability": {
    "mode": "sync_wal",
    "wal_group_commit_us": 250,
    "wal_segment_mb": 128,
    "min_free_disk_mb": 2048
  },
  "limits": {
    "memory_mb": 4096,
    "max_connections": 50000,
    "max_message_bytes": 16777216
  },
  "tls": {
    "cert_path": "/etc/aether/tls/server.crt",
    "key_path": "/etc/aether/tls/server.key",
    "min_version": "1.3"
  }
}`,
        },
        callout: {
          type: 'tip',
          title: 'Group Commit 延迟与吞吐甜点',
          text: '将 `wal_group_commit_us` 设为 `150–500` 微秒，可将同一微秒窗口内的并发写入合并为一次 NVMe `fdatasync`，在亚毫秒 P99 影响下使 Sync WAL 吞吐提升 4–8 倍。',
        },
      },
    ],
  },

  clustering: {
    slug: 'clustering',
    category: 'architecture',
    title: 'Multi-Raft 集群高可用与容灾',
    description:
      '零外部协调组件部署 3 节点或 5 节点 Multi-Raft 高可用集群，实现 186 ms 自动选主故障切换与在线快照备份恢复。',
    lead:
      'AetherMQ 在单二进制内部直接集成了 Multi-Raft 共识引擎，无需部署 ZooKeeper 或 etcd 即可实现金融级 RPO=0 高可用与水平扩展。',
    sections: [
      {
        heading: 'Multi-Raft 核心工作机制',
        paragraphs: [
          '不同于将全集群写流量塞进单个 Raft 组的瓶颈设计，AetherMQ 将不同队列划分到多个独立的 Raft 共识组，各组 Leader 均匀分布在集群所有节点上，实现写入吞吐与磁盘 I/O 的横向并行。',
        ],
        bullets: [
          '零外部依赖：节点发现、日志复制、选主与快照传输全部通过集群内部加密 RPC 端口（`:7000`）原生完成。',
          '实测 186 ms 自动故障切换：当某节点宕机或断网，多数派快速检测心跳超时并选举新 Leader 接管收发。',
          '安全与元数据强一致：用户、API Token、ACL 策略、队列定义与 XA 事务状态随 Raft 日志同步复制，切主不丢策略。',
        ],
      },
      {
        heading: '3 节点集群快速拉起示例',
        code: {
          label: 'Shell — 3 节点 Multi-Raft 集群启动',
          body: `# 节点 1 (10.0.1.11)
aether serve --node-id 1 --raft-bind 10.0.1.11:7001 \\
  --raft-peers 1=10.0.1.11:7001,2=10.0.1.12:7002,3=10.0.1.13:7003 \\
  --raft-mode quorum-ram \\
  --data-dir /var/lib/aether --config /etc/aether/aether.json

# 节点 2 (10.0.1.12)
aether serve --node-id 2 --raft-bind 10.0.1.12:7002 \\
  --raft-peers 1=10.0.1.11:7001,2=10.0.1.12:7002,3=10.0.1.13:7003 \\
  --raft-mode quorum-ram \\
  --data-dir /var/lib/aether --config /etc/aether/aether.json

# 节点 3 (10.0.1.13)
aether serve --node-id 3 --raft-bind 10.0.1.13:7003 \\
  --raft-peers 1=10.0.1.11:7001,2=10.0.1.12:7002,3=10.0.1.13:7003 \\
  --raft-mode quorum-ram \\
  --data-dir /var/lib/aether --config /etc/aether/aether.json`,
        },
      },
      {
        heading: '集群拓扑与仲裁规划建议',
        table: {
          headers: ['集群规模', '容错能力', '推荐机房布局', '说明'],
          rows: [
            ['3 节点（标准高可用）', '容忍 1 节点 / 单 AZ 故障', '同城三可用区（每 AZ 1 节点）', '延迟（<2 ms）与容错的最佳平衡'],
            ['5 节点（核心金融级）', '容忍同时丢失 2 节点', '三 AZ（2+2+1）或 5 机架', '支持滚动维护升级期间仍容忍突发宕机'],
            ['异地容灾（跨地域 DR）', '整地域灾难恢复', '异步异地复制 / S3 定时快照同步', '除非专线 RTT < 15 ms，否则不建议跨地域同步 Raft'],
          ],
        },
      },
      {
        heading: '集群状态巡检与在线快照',
        code: {
          label: 'Shell — 集群巡检与一致性快照',
          body: `# 查看 Multi-Raft Leader 分布与复制状态
aether ctl --url https://10.0.1.11:9443 cluster

# 滚动升级前执行计划内零停机切主
aether ctl --url https://10.0.1.11:9443 transfer-leader --group 1 --target 2`,
        },
        callout: {
          type: 'warn',
          title: '始终使用奇数节点部署',
          text: '切勿在生产环境部署 2 节点或 4 节点 Raft 集群。2 节点集群任意单节点故障即丧失多数派，可用性反而低于单节点。',
        },
      },
    ],
  },
};
