# 异地排练的 TURN 中继准入和接续

候选、检测和媒体帧由合成排练端提供。中继适配端按分配号给出容量、活性和释放记录。媒体字节可送到本地观察端。

## 资料约定

calls 中 directions 使用 from>to，relay 许可约束整条选中的中继路径。relays 的 slots 是同时占用的分配额度。candidate 中 kind 为 host、srflx 或 relay，address 是合成地址。generation 属于 call。relay 候选带有已存在的 allocation 引用，候选消息先于、后于分配回执均可能到达。
allocations 是中继独立观测，不由呼叫方宣称。active 回执中 until 是活性期限，release-pending 无法证明已释放。checks 与 nominations 各由所列端产生，local/remote 指向候选 ID。frames 的 seq 属于 call、flow，重协商不会另开序列域。permissions 的 allow=false 表示到时生效的撤回。at 与 until 均用同一时钟的相对秒。

资料均为合成，位于 `data/records.json`。原始媒体、报文或分片在需要时由记录引用。各类输入的时间表示到达时刻或各自声明的时刻，按字段含义读取。

## 本地运行

需要 Node.js 22。使用标准库，无需下载 npm 依赖。运行 `npm test` 检查约定中的真实数据和本地观察入口。用 `npm run peer -- 0` 启动原始观察端，它输出随机选取的回环地址。向 `/observe` POST 合成消息会收到 202。用 GET `/observations` 查本次进程原样收到的 Base64 字节。可分别启动不同角色的观察端。

同行和观察端只提供既有输入、回执数据与实际收发观察。
