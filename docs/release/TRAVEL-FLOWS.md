# wink · 旅行业务流程图

2026-12-28 更新 · 验收租户 123 · 模拟支付

[离线浏览网页版](./TRAVEL-FLOWS.html) · [交易验收](./TRAVEL-FLOW-QA.md) · [售后验收](./TRAVEL-SUPPORT-QA.md) · [直达售后与结算](./TRAVEL-FLOWS.html#flow-15)

绿色为已实测节点，黄色为判断，灰蓝为按代码或配置核对，红色为人工处理。验收包含页面、接口与自动化测试。线下收付款只登记测试凭证，未发生真实资金流转。

## 01 旅行服务总览

旅客可以先描述中国旅行计划，也可以为已有行程单独选地陪。

```mermaid
flowchart TD
    A["首页与旅行内容"]:::done
    B{"已有行程吗"}:::gate
    C["目的地与线路"]:::done
    D["案例与地陪分享"]:::done
    E["定制或组合需求"]:::done
    F["独立地陪需求"]:::done
    G["旅行社报价"]:::done
    H["平台排班与报价"]:::done
    I["旅行社直接收款"]:::done
    J["平台收地陪服务费"]:::done
    K["确认行程与履约"]:::done
    L["评价或投稿分享"]:::done
    M["向平台申请售后"]:::done
    N["地陪线下结算"]:::done
    A --> B
    B -->|规划中| C
    B -->|找地陪| D
    C --> E
    C --> D
    D -->|组合| E
    D -->|单订| F
    E --> G
    E -->|需要陪同| H
    F --> H
    G --> I
    H --> J
    I --> K
    J --> K
    K -->|完成后| L
    K -->|遇到问题| M
    K -->|地陪已履约| N
    classDef done fill:#e7f4ed,stroke:#8fbbae,color:#104d42
    classDef gate fill:#fff3da,stroke:#cdab6e,color:#644718
    classDef ref fill:#eef1f5,stroke:#b6c1cb,color:#334755
    classDef manual fill:#fff0ec,stroke:#cb8879,color:#8f372c
```

旅行社负责行程、合同、费用和保险。平台负责地陪审核、排班与服务保障，统一受理两类服务的售后。旅客退款与平台向地陪结算分开核对。

## 02 内容发布与浏览

首屏引导进入目的地和线路。地陪既能从案例进入，也能独立浏览。

```mermaid
flowchart TD
    A["运营维护城市与攻略"]:::ref
    B["运营维护线路与案例"]:::ref
    C["维护地陪和推荐位"]:::ref
    D["按时间与排序筛选"]:::ref
    E["公开目录接口"]:::done
    F["首页与目的地"]:::done
    G["线路筛选及详情"]:::done
    H["攻略及关联线路"]:::done
    I["客户案例"]:::done
    J["地陪主页"]:::done
    K["动态与评论"]:::done
    L["带来源定制"]:::done
    M["选人或平台匹配"]:::done
    A --> D
    B --> D
    C --> D
    D --> E
    E --> F
    F --> G
    F --> H
    H --> G
    G --> I
    I --> J
    G -->|有关联时| J
    G -->|有分享时| K
    G --> L
    E --> J
    J --> K
    K -->|查看作者| J
    J --> M
    classDef done fill:#e7f4ed,stroke:#8fbbae,color:#104d42
    classDef gate fill:#fff3da,stroke:#cdab6e,color:#644718
    classDef ref fill:#eef1f5,stroke:#b6c1cb,color:#334755
    classDef manual fill:#fff0ec,stroke:#cb8879,color:#8f372c
```

测试覆盖目录、筛选、无内容城市和详情跳转。内容由服务端接口提供。本轮没有修改公开推荐位，运营配置按代码核对。

## 03 咨询、转单与认领

短咨询可以先不填日期。正式需求按会员身份或经核实的邮箱归属。

```mermaid
flowchart TD
    A["首页或快捷咨询"]:::done
    B["运营核实联系方式"]:::done
    C{"核实通过"}:::gate
    D["转正式询单"]:::done
    E["直接定制或组合"]:::done
    F["记录旅客需求"]:::done
    G{"提交时已登录"}:::gate
    H["游客待认领"]:::done
    I["本人邮箱匹配并认领"]:::done
    J["我的旅行"]:::done
    K["租户内创建或复用线索"]:::done
    L["运营跟进"]:::done
    A --> B
    B --> C
    C -->|否| B
    C -->|是| D
    D --> F
    E --> F
    F --> G
    G -->|否| H
    H --> I
    I --> J
    G -->|是| J
    F --> K
    K --> L
    J --> L
    classDef done fill:#e7f4ed,stroke:#8fbbae,color:#104d42
    classDef gate fill:#fff3da,stroke:#cdab6e,color:#644718
    classDef ref fill:#eef1f5,stroke:#b6c1cb,color:#334755
    classDef manual fill:#fff0ec,stroke:#cb8879,color:#8f372c
```

部署后咨询 15 转询单 45，重复转单返回同一编号。询单 45 和 46 复用线索 37。访客询单 41 经会员本人认领。会话失效时也须检查待认领区。

## 04 定制旅行与组合报价

旅行与地陪分行报价。旅客确认时，系统保存适用的取消规则版本、服务日期、时段和价格。

```mermaid
flowchart TD
    A["旅行需求与偏好"]:::done
    B["运营跟进"]:::done
    C["旅行社确认行程合同保险"]:::ref
    D["创建预订单草稿"]:::done
    E["添加旅行服务行"]:::done
    F{"需要地陪"}:::gate
    G["添加地陪行并排班"]:::done
    H["汇总分项费用"]:::done
    I["发给会员"]:::done
    J["查看预订单与沟通记录"]:::done
    K["旅行社付款凭证"]:::done
    L["平台地陪付款"]:::done
    M["用户确认及运营核验"]:::done
    N["生成正式订单"]:::done
    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F -->|需要| G
    F -->|不需要| H
    G --> H
    H --> I
    I --> J
    J --> K
    J -->|有地陪| L
    K --> M
    L --> M
    M --> N
    classDef done fill:#e7f4ed,stroke:#8fbbae,color:#104d42
    classDef gate fill:#fff3da,stroke:#cdab6e,color:#644718
    classDef ref fill:#eef1f5,stroke:#b6c1cb,color:#334755
    classDef manual fill:#fff0ec,stroke:#cb8879,color:#8f372c
```

组合预订单 29 转正式单 11。门户从“我的旅行 → 预订单”稳定查找报价。管理端从旅行需求发起时仅预填部分信息，原询单编号关联需核实。

## 05 独立地陪与旅行加选

提交前核对来源。旅行订单和新地陪报价分别推进。

```mermaid
flowchart TD
    A["已有行程或选定地陪"]:::done
    B["预订单或正式旅行单"]:::done
    C["选择可用行程段"]:::done
    D["填写日期人数时段"]:::done
    E["校验来源及日期范围"]:::done
    F{"有效且不冲突"}:::gate
    G["纠正后重试"]:::done
    H["创建或复用地陪询单"]:::done
    I{"已发报价"}:::gate
    J["旅客撤回"]:::done
    K["独立地陪预订单"]:::done
    L["全款与转正式单"]:::done
    M["原旅行可先确认"]:::done
    A --> D
    B --> C
    C --> D
    D --> E
    E --> F
    F -->|否| G
    G --> D
    F -->|是| H
    H --> I
    I -->|未发且撤回| J
    I -->|已发| K
    K --> L
    B --> M
    classDef done fill:#e7f4ed,stroke:#8fbbae,color:#104d42
    classDef gate fill:#fff3da,stroke:#cdab6e,color:#644718
    classDef ref fill:#eef1f5,stroke:#b6c1cb,color:#334755
    classDef manual fill:#fff0ec,stroke:#cb8879,color:#8f372c
```

预订单 26 加选后撤回询单 12。预订单 27 与独立报价 28 分别转单 10 和 9。独立报价要求在线全款。服务范围外日期、地点和时段冲突均有拦截。

## 06 地陪报价与排班

先确定服务日期、范围、人员和价格，再发报价。

```mermaid
flowchart TD
    A["地陪需求"]:::done
    B["运营创建报价草稿"]:::done
    C["安排人员与时段"]:::done
    D{"人员有空"}:::gate
    E["调整人员或日期"]:::done
    F{"排班完整"}:::gate
    G["补足服务时段"]:::done
    H["发送报价"]:::done
    I["会员查看报价与取消规则"]:::done
    J{"是否付款"}:::gate
    K["取消并释放排班"]:::done
    L["进入支付确认"]:::done
    M["可用时段重新报价"]:::done
    A --> B
    B --> C
    C --> D
    D -->|冲突| E
    E --> C
    D -->|空闲| F
    F -->|否| G
    G --> C
    F -->|是| H
    H --> I
    I --> J
    J -->|未付取消| K
    J -->|付款| L
    K --> M
    classDef done fill:#e7f4ed,stroke:#8fbbae,color:#104d42
    classDef gate fill:#fff3da,stroke:#cdab6e,color:#644718
    classDef ref fill:#eef1f5,stroke:#b6c1cb,color:#334755
    classDef manual fill:#fff0ec,stroke:#cb8879,color:#8f372c
```

同一天全天服务需覆盖上午和下午。报价 31 取消后释放时段，报价 32 成功安排。草稿阶段不对旅客展示，已发报价后按单据状态处理取消。

## 07 分项支付与回调

旅行社款项直接支付给旅行社。平台只受理可支付的地陪服务行。

```mermaid
flowchart TD
    A["会员查看报价"]:::done
    B{"服务类型"}:::gate
    C["旅行社线下收款"]:::done
    D["填写收款凭证"]:::done
    E["读取地陪应付金额"]:::done
    F["获取可用支付渠道"]:::done
    G["创建或复用支付单"]:::done
    H["模拟支付提交"]:::done
    I{"支付结果"}:::gate
    J["核对回调及明细"]:::done
    K["等待或重新查询"]:::ref
    L["已关闭后按状态重试"]:::ref
    M["用户确认或回到预订单"]:::done
    N["运营核验并转正式单"]:::done
    A --> B
    B -->|旅行| C
    C --> D
    B -->|地陪| E
    E --> F
    F --> G
    G --> H
    H --> I
    I -->|成功| J
    I -->|处理中| K
    K --> I
    I -->|已关闭| L
    L -->|仍可付| G
    J --> M
    D --> M
    M --> N
    classDef done fill:#e7f4ed,stroke:#8fbbae,color:#104d42
    classDef gate fill:#fff3da,stroke:#cdab6e,color:#644718
    classDef ref fill:#eef1f5,stroke:#b6c1cb,color:#334755
    classDef manual fill:#fff0ec,stroke:#cb8879,color:#8f372c
```

首轮支付单 21 至 26 合计模拟支付 902 元。售后另测 6 笔模拟退款，共 365 元。服务端核对支付单、渠道流水、回调和旅行明细，成功后重复扣款被拒。在线付款和用户确认可先后发生，确认前需核对旅行社凭证。

## 08 定金与线下尾款

本分支适用于普通地陪预付行。独立报价仅允许在线全额付款。

```mermaid
flowchart TD
    A["地陪预付服务"]:::done
    B["平台按比例收取定金"]:::done
    C["正式订单待付尾款"]:::done
    D["当面支付给地陪"]:::ref
    E["会员申报可附凭证"]:::done
    F["等待后台审核"]:::done
    G{"核实收款"}:::gate
    H["反馈驳回原因"]:::done
    I["重新提交凭证"]:::done
    J["尾款已核实"]:::done
    K["运营手工标记收款"]:::ref
    L["可进入履约核验"]:::done
    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    G -->|驳回| H
    H --> I
    I --> F
    G -->|通过| J
    D --> K
    K --> J
    J --> L
    classDef done fill:#e7f4ed,stroke:#8fbbae,color:#104d42
    classDef gate fill:#fff3da,stroke:#cdab6e,color:#644718
    classDef ref fill:#eef1f5,stroke:#b6c1cb,color:#334755
    classDef manual fill:#fff0ec,stroke:#cb8879,color:#8f372c
```

正式单 15 总价 229.99，30% 定金 69.00，尾款 160.99。申报、驳回重报及审核通过均已实测。取消服务时，已收尾款凭证核退，未收部分只调整应付额。

## 09 正式订单与履约

订单保留服务明细快照。平台逐项检查日期、金额和收款状态。

```mermaid
flowchart TD
    A["运营核验预订单"]:::done
    B["正式订单与服务明细"]:::done
    C{"已过末个服务日"}:::gate
    D["提前履约被拒"]:::done
    E{"明细完整且金额一致"}:::gate
    F["旅行社凭证核验"]:::done
    G["地陪排班与收款核验"]:::done
    H["预付行核对尾款"]:::done
    I{"全部通过"}:::gate
    J["履约被拒并核查"]:::done
    K["运营确认完成"]:::done
    L["私人评价或投稿"]:::done
    M["重复完成被拒"]:::done
    A --> B
    B --> C
    C -->|否| D
    C -->|是| E
    E -->|否| J
    E -->|旅行| F
    E -->|地陪| G
    G -->|有尾款| H
    F --> I
    G -->|全款| I
    H --> I
    I -->|否| J
    I -->|是| K
    K --> L
    K --> M
    classDef done fill:#e7f4ed,stroke:#8fbbae,color:#104d42
    classDef gate fill:#fff3da,stroke:#cdab6e,color:#644718
    classDef ref fill:#eef1f5,stroke:#b6c1cb,color:#334755
    classDef manual fill:#fff0ec,stroke:#cb8879,color:#8f372c
```

按中国时间核对最后一个服务日。订单 6、7 被拦截，订单 8、11、14、15 完成。部分退款后须核对原收款、退款明细和保留排班。订单 16、17 的剩余服务均完成履约。

## 10 撤回、取消与售后

未出报价的地陪询单可以撤回。已收款的服务先核实收款方和范围，再由平台跟进。

```mermaid
flowchart TD
    A["旅客准备撤回或取消"]:::done
    B{"当前进度"}:::gate
    C["撤回未报价的地陪询单"]:::done
    D{"付款状态"}:::gate
    E["等待支付渠道确认"]:::ref
    F["按允许状态取消预订单"]:::done
    G["释放原排班"]:::done
    H["选择受影响的服务"]:::done
    I["提交变更、退款或投诉"]:::done
    J["按工单编号跟进"]:::done
    K["紧急情况先查看值班渠道"]:::done
    A --> B
    B -->|地陪询单| C
    B -->|预订单| D
    B -->|正式单| H
    D -->|支付中| E
    E -->|查明后| D
    D -->|未收款| F
    F --> G
    D -->|已收款| H
    H --> I
    I --> J
    K -->|补录工单| H
    classDef done fill:#e7f4ed,stroke:#8fbbae,color:#104d42
    classDef gate fill:#fff3da,stroke:#cdab6e,color:#644718
    classDef ref fill:#eef1f5,stroke:#b6c1cb,color:#334755
    classDef manual fill:#fff0ec,stroke:#cb8879,color:#8f372c
```

支付中的订单要先确认关闭或到账。预订单转为正式单后，从正式单发起售后。后加的地陪有独立订单，请从地陪订单申请。

## 11 地陪入驻与资料管理

会员在前台申请，平台审核身份、资料和服务范围。

```mermaid
flowchart TD
    A["会员登录"]:::done
    B["提交资料与常驻城市"]:::done
    C["申请待审核"]:::done
    D{"审核结果"}:::gate
    E["修改后重提"]:::ref
    F["通过并启用"]:::done
    G["公开地陪主页"]:::done
    H["本人更新资料"]:::ref
    I["暂停展示"]:::ref
    J["本人撤回"]:::done
    K["停止公开展示"]:::done
    L["重新申请"]:::ref
    A --> B
    B --> C
    C --> D
    D -->|驳回| E
    E --> C
    D -->|通过| F
    F --> G
    G --> H
    H -->|重新审核| C
    G -->|平台停用| I
    I --> K
    G --> J
    J --> K
    K --> L
    L --> B
    classDef done fill:#e7f4ed,stroke:#8fbbae,color:#104d42
    classDef gate fill:#fff3da,stroke:#cdab6e,color:#644718
    classDef ref fill:#eef1f5,stroke:#b6c1cb,color:#334755
    classDef manual fill:#fff0ec,stroke:#cb8879,color:#8f372c
```

测试账号提交申请 14。运营在管理接口审批后，本人主页发布入口正常开放。测试完成后由申请人撤回，状态回读为 3。身份材料真实性和线下资质审核未模拟。

## 12 地陪动态与交流

以旅行分享带出地陪，旅客可从互动继续进入陪同申请。

```mermaid
flowchart TD
    A["地陪本人登录"]:::done
    B["选择目的地并发布"]:::done
    C["地陪主页动态"]:::done
    D["平台核实与推荐"]:::ref
    E["旅行分享列表"]:::done
    F["查看详情"]:::done
    G{"已登录"}:::gate
    H["点赞或取消赞"]:::done
    I["旅客评论"]:::done
    J["登录后返回"]:::done
    K["地陪回复"]:::done
    L["本人删除动态"]:::done
    M["正文停止展示"]:::done
    N["进入地陪主页咨询"]:::done
    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    C --> F
    F --> G
    G -->|已登录| H
    G -->|已登录| I
    G -->|未登录| J
    J --> G
    I --> K
    K --> L
    L --> M
    F --> N
    classDef done fill:#e7f4ed,stroke:#8fbbae,color:#104d42
    classDef gate fill:#fff3da,stroke:#cdab6e,color:#644718
    classDef ref fill:#eef1f5,stroke:#b6c1cb,color:#334755
    classDef manual fill:#fff0ec,stroke:#cb8879,color:#8f372c
```

地陪主页发布动态 26，旅客点赞、撤赞并留言，地陪回复后删除帖子，刷新确认不再展示。推荐位的后台配置本轮没有变更。

## 13 评价、分享与案例授权

服务评价只供旅客本人和平台查看。公开案例需要另行投稿、审核并取得授权。

```mermaid
flowchart TD
    A["我的旅行"]:::done
    B["预览并复制行程文字"]:::done
    C["原订单仅本人可查"]:::done
    D{"订单已完成"}:::gate
    E["暂不能评价或投稿"]:::done
    F["分别评价旅行社与地陪"]:::done
    G["提交私人评价"]:::done
    H["另行投稿并同意声明"]:::done
    I{"运营审核通过"}:::gate
    J["保持非公开"]:::done
    K["关联实际服务和地陪"]:::done
    L["公开案例供浏览互动"]:::done
    M["撤销授权并下架"]:::done
    N["核实授权记录与订单"]:::done
    O{"公开授权有效"}:::gate
    P["退回处理"]:::ref
    A --> B
    B --> C
    A --> D
    D -->|否| E
    D -->|完成后评价| F
    F --> G
    D -->|完成后投稿| H
    H --> I
    I -->|否| P
    I -->|是| N
    N --> O
    O -->|否| J
    O -->|是| K
    K --> L
    L --> M
    classDef done fill:#e7f4ed,stroke:#8fbbae,color:#104d42
    classDef gate fill:#fff3da,stroke:#cdab6e,color:#644718
    classDef ref fill:#eef1f5,stroke:#b6c1cb,color:#334755
    classDef manual fill:#fff0ec,stroke:#cb8879,color:#8f372c
```

工单 5 分别给旅行社和地陪打分，重复评价被拦截，未生成公开案例。案例 9017、9018 经独立审核和授权，撤回授权后停止展示。

## 14 沟通记录、定价与核对

预订单时间线用于查看报价跟进记录。正式售后另开工单，旅客与客服在工单内沟通。

```mermaid
flowchart TD
    A["运营记录跟进"]:::done
    B{"关联对象"}:::gate
    C["线索跟进"]:::done
    D["预订单沟通"]:::done
    E["正式订单内部记录"]:::ref
    F["本人只读预订单时间线"]:::done
    G["其他会员不可见"]:::done
    H["维护地陪标准价"]:::ref
    I["排班实际价格"]:::done
    J["服务行与报价金额"]:::done
    K["核对平台收款与退款"]:::done
    L["核对旅行社凭证"]:::done
    M["按实际履约排班核定报酬"]:::done
    N["财务登记线下结算"]:::done
    A --> B
    B -->|线索| C
    B -->|预订单| D
    B -->|订单| E
    D --> F
    D --> G
    H --> I
    I --> J
    J -->|地陪| K
    J -->|旅行| L
    C -->|形成报价| J
    K -->|履约后| M
    M --> N
    classDef done fill:#e7f4ed,stroke:#8fbbae,color:#104d42
    classDef gate fill:#fff3da,stroke:#cdab6e,color:#644718
    classDef ref fill:#eef1f5,stroke:#b6c1cb,color:#334755
    classDef manual fill:#fff0ec,stroke:#cb8879,color:#8f372c
```

跟进记录 9、10 验证了线索与预订单权限。地陪报价表示旅客购买服务的价格，财务另按合作协议核定报酬。

## 15 售后受理与紧急协助

旅客可以直接向 wink 投诉，无需先找旅行社或地陪。影响出行或安全时，优先寻求即时协助。

```mermaid
flowchart TD
    A{"旅客需要什么帮助"}:::gate
    B["查看值班及备用渠道"]:::done
    C["先联系值班人员"]:::manual
    D["登录后选择订单和服务"]:::done
    E["补充受影响的时段"]:::done
    F["说明情况并提交工单"]:::done
    G{"工单类型"}:::gate
    H["值班人员优先跟进"]:::done
    I["客服接单或转交"]:::done
    J["在工单内留言和补证"]:::done
    K["超时升级复核"]:::done
    A -->|紧急协助| B
    A -->|变更、退款或投诉| D
    B -->|有即时渠道| C
    B -->|暂无即时渠道| D
    C -->|补录| D
    D --> E
    E --> F
    F --> G
    G -->|紧急| H
    G -->|日常| I
    H --> J
    I --> J
    I -->|超时| K
    K --> J
    classDef done fill:#e7f4ed,stroke:#8fbbae,color:#104d42
    classDef gate fill:#fff3da,stroke:#cdab6e,color:#644718
    classDef ref fill:#eef1f5,stroke:#b6c1cb,color:#334755
    classDef manual fill:#fff0ec,stroke:#cb8879,color:#8f372c
```

- **紧急求助**　紧急时先查看可用的值班或备用渠道。邮件和留言可能延迟。
- **提交与跟进**　登录后选择受影响的订单和服务时段。紧急求助可先写地点和情况，随后补充凭证。
- **查看进度**　从“我的旅行 → Support & Refunds”打开原工单，查看回复或补充证据。

工单 8 分派给值班人员，双方能继续留言。工单 10 超时后升级。本次验证了联系入口，未拨打真实电话。

## 16 方案审批与申诉

一个工单可以包含多项服务。客服逐项拟定处理意见，另一位有权限的人员审批后，旅客才能确认。

```mermaid
flowchart TD
    A["客服核实诉求与证据"]:::done
    B["旅客补充材料"]:::done
    C["逐项拟定方案和有效期"]:::done
    D{"另一人审批"}:::gate
    E["旅客查看方案"]:::done
    F{"旅客决定"}:::gate
    G["执行已确认的处理项"]:::done
    H{"各项都有结果"}:::gate
    I["工单已解决"]:::done
    J["旅客确认关闭"]:::done
    K["升级复核并保留原方案"]:::done
    L["旅客撤回申请"]:::ref
    M["过期后重新拟定"]:::ref
    N["跟进未完成的处理项"]:::ref
    A -->|缺材料| B
    B -->|补齐| A
    A -->|已核实| C
    C --> D
    D -->|退回| C
    D -->|通过| E
    E --> F
    E -->|已过期| M
    M --> C
    F -->|接受| G
    F -->|有异议| K
    F -->|撤回| L
    G --> H
    H -->|否| N
    N -->|核实| H
    H -->|是| I
    I -->|认可| J
    I -->|申诉| K
    K -->|重新核实| A
    classDef done fill:#e7f4ed,stroke:#8fbbae,color:#104d42
    classDef gate fill:#fff3da,stroke:#cdab6e,color:#644718
    classDef ref fill:#eef1f5,stroke:#b6c1cb,color:#334755
    classDef manual fill:#fff0ec,stroke:#cb8879,color:#8f372c
```

- **客服拟定**　列明每项服务的处理方式、金额和有效期。内部备注与旅客可见留言分开。
- **旅客确认**　方案过期需重新拟定。执行前可撤回申请，对方案有异议可要求复核。
- **处理结果**　待执行的项目仍需跟进。全部解决后，旅客可确认关闭或申诉。

工单 4 包含旅行社和地陪两项服务。旅客提出异议后，客服调整方案，另一人重新审批。已执行的项目保留原记录。

## 17 改期与更换地陪

变更前保留原安排。旅客确认方案后，平台再次核实档期和差价，只切换选定的服务时段。

```mermaid
flowchart TD
    A["选原地陪、日期和时段"]:::done
    B["核实新安排及差价"]:::ref
    C["方案审批后交旅客确认"]:::done
    D{"是否有差价"}:::gate
    E["核对补款凭证"]:::ref
    F["核实应退差价和渠道"]:::ref
    G["复查原排班与新档期"]:::done
    H{"新安排可用"}:::gate
    I["保留原人选及档期"]:::done
    J["重新选人或改期"]:::done
    K["执行已确认的变更"]:::done
    L["其余服务保持原样"]:::done
    A --> B
    B --> C
    C --> D
    D -->|需补款| E
    D -->|需退差价| F
    D -->|无差价| G
    E --> G
    F --> G
    G --> H
    H -->|冲突| I
    I --> J
    J -->|重新拟定| B
    H -->|可用| K
    K --> L
    classDef done fill:#e7f4ed,stroke:#8fbbae,color:#104d42
    classDef gate fill:#fff3da,stroke:#cdab6e,color:#644718
    classDef ref fill:#eef1f5,stroke:#b6c1cb,color:#334755
    classDef manual fill:#fff0ec,stroke:#cb8879,color:#8f372c
```

- **确认范围**　选中具体日期和时段。提交申请时继续保留原人选。
- **核对差价**　需要补款时先核实凭证。需要退差价时按原收款来源处理。
- **处理冲突**　新档期已被占用时，换人或改期后重新审批，再由旅客确认。

组合订单 25 共四天八个排班。工单 15 申请更换第四天下午的地陪，第一次因档期冲突保留全部安排。重新审批和确认后，仅排班 32 从地陪 10 改为 11。

## 18 按收款来源拆分退款

组合订单可合并提交工单，分别核对旅行社款项、平台收取的地陪全款或定金，以及当面尾款。

```mermaid
flowchart TD
    A["选受影响的服务和时段"]:::done
    B["核对当时的规则和责任"]:::done
    C{"涉及哪笔款"}:::gate
    D["核对旅行社凭证"]:::done
    E["查原支付单"]:::done
    F{"尾款已收"}:::gate
    G["退费或申请垫付"]:::done
    H["计算可退余额"]:::done
    I["核对实收凭证"]:::done
    J["核减未付部分"]:::done
    K["逐项列明处理方案"]:::done
    L["审批后交旅客确认"]:::done
    A --> B
    B --> C
    C -->|旅行社| D
    C -->|平台| E
    C -->|当面尾款| F
    D --> G
    E --> H
    F -->|已收| I
    F -->|未收| J
    G --> K
    H --> K
    I --> K
    J --> K
    K --> L
    classDef done fill:#e7f4ed,stroke:#8fbbae,color:#104d42
    classDef gate fill:#fff3da,stroke:#cdab6e,color:#644718
    classDef ref fill:#eef1f5,stroke:#b6c1cb,color:#334755
    classDef manual fill:#fff0ec,stroke:#cb8879,color:#8f372c
```

- **旅行社收款**　按合同和收款凭证核对，由旅行社退回。例外垫付另行审批。
- **平台收款**　地陪取消适用确认时的规则。可退上限为成功实收减去已退及退款处理中占用的金额。
- **当面尾款**　已收尾款须核实收款人、实际金额及退回凭证。未收尾款仅核减取消部分。缺少适用规则时由客服核实。

订单 17 线上退定金 30 元，线下退已收尾款 70 元。预订单 45 未收的 70 元只减应付额，不产生退款。

## 19 退款结果与剩余履约

平台只从原支付单退款。处理中的金额先占用，结果不明时回查原单，避免重复退款。

```mermaid
flowchart TD
    A["旅客确认含线上退款的方案"]:::done
    B["核实所需线下凭证"]:::done
    C["按原支付单发起退款"]:::done
    D{"支付中心结果"}:::gate
    E["保留原退款号查单"]:::done
    F["财务核实失败原因"]:::ref
    G["核对成功回执与金额"]:::done
    H["执行批准的取消范围"]:::done
    I["核对有效排班和剩余应收"]:::done
    J{"服务状态"}:::gate
    K["继续转单或履约"]:::done
    L["全部取消后阻止履约"]:::done
    M["保留原履约记录"]:::done
    A -->|另有线下项目| B
    A -->|仅线上| C
    B --> C
    C --> D
    D -->|处理中或未知| E
    E -->|查单| D
    D -->|明确失败| F
    F -->|核准重试| C
    D -->|成功| G
    G -->|涉及取消| H
    G -->|只退款| I
    H --> I
    I --> J
    J -->|待履约| K
    J -->|全部取消| L
    J -->|已完成| M
    classDef done fill:#e7f4ed,stroke:#8fbbae,color:#104d42
    classDef gate fill:#fff3da,stroke:#cdab6e,color:#644718
    classDef ref fill:#eef1f5,stroke:#b6c1cb,color:#334755
    classDef manual fill:#fff0ec,stroke:#cb8879,color:#8f372c
```

- **先查退款单**　结果未知时继续查询原退款号。只有明确失败后，财务才能核查并重试。
- **再核剩余服务**　核对退款记录、保留的排班和应收金额。部分退款后，符合条件的服务仍能转单、履约。
- **核对处理结果**　纯线下退款只登记退回凭证。客服关闭工单不能代替退款成功。

预订单 37 取消下午并退 100 元，保留上午，转为订单 16 后正常履约。订单 20 所有时段取消且全退，继续履约被拒。支付单 27 重放回调后仍只有一笔退款。

## 20 退费、垫付与补偿

旅行社通常直接退回其收款。例外垫付需要审批。同一笔损失只能退还一次，额外补偿单独列项。

```mermaid
flowchart TD
    A["旅客确认已审批方案"]:::done
    B{"按批准项目分别执行"}:::gate
    C["旅行社直接退款"]:::manual
    D["平台先行垫付"]:::manual
    E["兑现现金、券或其他权益"]:::manual
    F["核实实际退款人和凭证"]:::done
    G["登记垫付金额与凭证"]:::done
    H["另记补偿凭证"]:::done
    I["核对旅客各项处理结果"]:::done
    J["全部完成后通知旅客"]:::done
    K["财务单独跟进追偿"]:::done
    L["登记收回金额和凭证"]:::done
    A --> B
    B -->|旅行社退费| C
    B -->|平台垫付| D
    B -->|额外补偿| E
    C --> F
    D --> G
    E --> H
    F --> I
    G --> I
    H --> I
    I --> J
    G -->|另行追偿| K
    K --> L
    classDef done fill:#e7f4ed,stroke:#8fbbae,color:#104d42
    classDef gate fill:#fff3da,stroke:#cdab6e,color:#644718
    classDef ref fill:#eef1f5,stroke:#b6c1cb,color:#334755
    classDef manual fill:#fff0ec,stroke:#cb8879,color:#8f372c
```

- **核实退款**　旅行社直接退回时，财务核实实际退款人、金额与凭证。
- **区分垫付和补偿**　垫付覆盖的损失不能再退一次。额外补偿单独审批和登记，不能默认用券抵退款。
- **单独追偿**　平台垫付后，财务继续向责任方追偿。旅客无需等待追偿完成才能结案。

工单 4 垫付 45.80 元，重复退款被拒。另记 15 元现金补偿和其他权益。旅客问题解决后，财务仍可跟进追偿。工单 14 仅登记旅行社线下退费，未调用平台退款。

## 21 地陪报酬与线下结算

平台统一在线下与地陪结算。核算到实际履约人员、日期和时段，其他无争议的排班可以继续。

```mermaid
flowchart TD
    A["按实际履约排班逐段核对"]:::done
    B{"人员变动或有争议"}:::gate
    C["仅暂缓相关时段"]:::done
    D["核定协议报酬与代收款"]:::done
    E{"尾款分配一致"}:::gate
    F["待核对并补齐凭证"]:::done
    G["计算应结净额"]:::done
    H{"应结金额"}:::gate
    I["转人工核查"]:::done
    J["导出可结清单"]:::done
    K["线下付款或抵销"]:::manual
    L["凭证登记后标记已结算"]:::done
    A --> B
    B -->|有| C
    C -->|解除后| D
    B -->|无| D
    D --> E
    E -->|否| F
    F -->|重核| D
    E -->|是| G
    G --> H
    H -->|负数| I
    H -->|零或正数| J
    J --> K
    K --> L
    classDef done fill:#e7f4ed,stroke:#8fbbae,color:#104d42
    classDef gate fill:#fff3da,stroke:#cdab6e,color:#644718
    classDef ref fill:#eef1f5,stroke:#b6c1cb,color:#334755
    classDef manual fill:#fff0ec,stroke:#cb8879,color:#8f372c
```

- **核定报酬**　按协议确认自营或合作地陪的报酬。平台统一线下结算，不自动分账，不开放地陪提现。
- **核对代收**　多人服务时，尾款逐笔归到实际收款人。可抵扣额最多为实收减已退，平台收取的定金不再抵扣。
- **计算净额**　协议报酬 − 核准抵扣 ＋ 已批调整 − 已结金额。负数交人工核查，平台不自动扣款。

订单 21 上午报酬 175 元，扣除该地陪代收的 140 元后结算 35 元。下午有争议，仅暂缓下午。

## 22 结算登记与事后调整

导出清单不会入账。付款登记需要同一地陪的明细、实付日期、批次、金额和凭证。

```mermaid
flowchart TD
    A["财务核对线下付款"]:::done
    B{"批次唯一且金额相符"}:::gate
    C["拒绝重复或不符的登记"]:::done
    D["保存付款记录和凭证"]:::done
    E{"结算后发生售后"}:::gate
    F["保留已结记录"]:::done
    G["单独跟进旅客退款或投诉"]:::done
    H{"需调整地陪报酬"}:::gate
    I["关联原付款另记调整"]:::done
    J{"调整后应结净额"}:::gate
    K["负额转人工核对"]:::done
    L["按差额再次线下结算"]:::done
    M["余额结清"]:::done
    A --> B
    B -->|否| C
    B -->|是| D
    D --> E
    E -->|无| F
    E -->|有| G
    G -->|另核对报酬| H
    H -->|不调整| F
    H -->|需调整| I
    I --> J
    J -->|负数| K
    J -->|正数| L
    J -->|为零| M
    L -->|补付登记| A
    classDef done fill:#e7f4ed,stroke:#8fbbae,color:#104d42
    classDef gate fill:#fff3da,stroke:#cdab6e,color:#644718
    classDef ref fill:#eef1f5,stroke:#b6c1cb,color:#334755
    classDef manual fill:#fff0ec,stroke:#cb8879,color:#8f372c
```

- **付款前**　同一批次只选同一地陪可结算的排班。导出或审核通过均不代表已付款。
- **付款后**　线下付款或抵销后，财务登记批次、日期、金额及凭证。系统保留经办人和原始记录。
- **售后再调整**　根据责任另记调整并关联原付款。正差额核对后补付，负差额交人工复核。

订单 21 连续导出两次仍为可结，登记 35 元后拒绝重复登记。工单 11 退款 5 元后，经核定另记 −5 元调整，保留原付款凭证并转人工核对。平台补偿不会自动扣减地陪报酬。
