"""Read-only evidence of the acceptance run. No credentials are printed or retained."""
from pathlib import Path
import datetime, json, subprocess
out=Path(__file__).resolve().parent.parent
assert out.exists(), 'Run at the wl-shop project root'
def query(names, statement):
    assert statement.split(None,1)[0]=='SELECT' and ';' not in statement
    cmd = """docker exec -i mysql sh -c 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" exec mysql --default-character-set=utf8mb4 -uroot --batch --raw -N ruoyi-vue-pro'"""
    sql = 'START TRANSACTION READ ONLY; '+statement+'; ROLLBACK;'
    r = subprocess.run(['ssh','-o','BatchMode=yes','-o','ConnectTimeout=8','mall-37',cmd],input=sql.encode(),stdout=subprocess.PIPE,stderr=subprocess.PIPE)
    if r.returncode:
        raise RuntimeError('MySQL read failed')
    rows = []
    for row in r.stdout.decode().strip().splitlines():
        parts=row.split('\t')
        assert len(parts)==len(names.split())
        rows.append(dict(zip(names.split(),[None if s=='NULL' else int(s) if s.isdigit() else s for s in parts])))
    return rows
def collect():
    result={'tenant':123,'at':datetime.datetime.now().isoformat(timespec='seconds'),'monetaryUnits':'CNY fen'}
    result['payments']=query('payId appId amount channel orderStatus extensionChannel extensionStatus callbackStatus callbacks preOrder line lineStatus',"""
SELECT o.id,o.app_id,o.price,o.channel_code,o.status,x.channel_code,x.status,n.status,n.notify_times,l.pre_order_id,l.id,l.line_status
FROM pay_order o
JOIN pay_order_extension x ON x.id=o.extension_id AND x.order_id=o.id AND x.tenant_id=o.tenant_id
JOIN pay_notify_task n ON n.type=1 AND n.data_id=o.id AND n.app_id=o.app_id AND n.tenant_id=o.tenant_id
JOIN travel_pre_order_line l ON l.pay_order_id=o.id AND l.tenant_id=o.tenant_id
WHERE o.tenant_id=123 AND o.app_id=10 AND o.id IN (21,22,23,24,25,26) AND o.deleted=0 AND n.deleted=0
ORDER BY o.id""")
    result['preorders']=query('id member orderType status total thirdParty online orderId',"""
SELECT id, member_user_id, order_type, status, total_amount, third_party_amount, online_amount, order_id
FROM travel_pre_order WHERE tenant_id=123 AND member_user_id IN (333,335) AND id BETWEEN 23 AND 36 AND deleted=0
ORDER BY id""")
    result['orders']=query('id member preOrder status total thirdParty online fulfilled lineStatuses',"""
SELECT o.id,o.member_user_id,o.pre_order_id,o.status,o.total_amount,o.third_party_amount,o.online_amount,
IF(o.completed_time IS NULL,0,1),GROUP_CONCAT(l.line_status ORDER BY l.id SEPARATOR ',')
FROM travel_order o JOIN travel_order_line l ON o.id=l.order_id AND o.tenant_id=l.tenant_id
WHERE o.tenant_id=123 AND o.member_user_id IN (333,335) AND o.id BETWEEN 6 AND 15 AND o.deleted=0 AND l.deleted=0 GROUP BY o.id ORDER BY o.id""")
    result['deposits']=query('orderId id deposit remaining confirmed audit status',"""
SELECT order_id,id,prepayment_amount,remaining_amount,IF(remaining_confirmed_time IS NULL,0,1),remaining_audit_status,line_status
FROM travel_order_line WHERE tenant_id=123 AND order_id IN (14,15) AND payment_type=2 AND deleted=0 ORDER BY order_id""")
    result['hostRequests']=query('id member originalInquiry sourcePreOrder ownItinerary quote status',"""
SELECT id,member_user_id,travel_inquiry_id,pre_order_id,is_own_itinerary+0,quote_pre_order_id,status FROM travel_escort_inquiry
WHERE tenant_id=123 AND id BETWEEN 10 AND 17 AND member_user_id IN (333,335) AND deleted=0 ORDER BY id""")
    result['stories']=query('id orderId author audit shelf authorization',"""
SELECT c.id,c.order_id,c.user_id,c.audit_status,c.status,b.status FROM promotion_case_share c JOIN promotion_travel_binding b
ON b.tenant_id=c.tenant_id AND b.kind='story' AND b.target_id=c.id
WHERE c.tenant_id=123 AND c.id IN (9017,9018) AND c.user_id IN (333,335) AND c.deleted=0 AND b.deleted=0 ORDER BY c.id""")
    result['provider']=query('id member audit',"""
SELECT id,user_id,audit_status FROM member_service_provider WHERE id=14 AND user_id=334 AND tenant_id=123 AND deleted=0""")
    result['consultation']=query('id status inquiry member',"""
SELECT id,status,inquiry_id,member_user_id FROM travel_consultation WHERE tenant_id=123 AND id IN (11,15) AND deleted=0 ORDER BY id""")
    result['inquiries']=query('id member clue',"""
SELECT id,member_user_id,clue_id FROM travel_inquiry WHERE tenant_id=123 AND id IN (40,43,44,45,46) AND deleted=0 ORDER BY id""")
    p=result['payments']
    assert len(p)==6 and sum(x['amount'] for x in p)==90200
    assert all(x['channel']==x['extensionChannel']=='mock' and x['orderStatus']==x['extensionStatus']==x['callbackStatus']==10 and x['callbacks']>=1 for x in p)
    assert all(x['status']==2 and x['fulfilled']==1 for x in result['orders'] if x['id'] in (8,11,14))
    assert len(result['stories'])==2 and all(x['shelf']==x['authorization']==1 for x in result['stories'])
    result['crm']=query('id owner tenant active',"""
SELECT c.id,c.owner_user_id,u.tenant_id,IF(u.status=0,1,0) FROM crm_clue c JOIN system_users u ON c.owner_user_id=u.id AND c.tenant_id=u.tenant_id
WHERE c.tenant_id=123 AND c.id IN (36,37) AND c.deleted=0 AND u.deleted=0 ORDER BY c.id""")
    result['cleanup']=query('staffActive membersDisabled rolesLeft grantsLeft accessLeft refreshLeft',"""
SELECT
(SELECT COUNT(*) FROM system_users WHERE tenant_id=123 AND id=133 AND status=0 AND deleted=0),
(SELECT COUNT(*) FROM member_user WHERE tenant_id=123 AND id IN (333,334,335) AND status=1 AND deleted=0),
(SELECT COUNT(*) FROM system_user_role WHERE tenant_id=123 AND user_id=133 AND role_id=114 AND deleted=0),
(SELECT COUNT(*) FROM system_role_menu WHERE tenant_id=123 AND role_id=114 AND deleted=0),
(SELECT COUNT(*) FROM system_oauth2_access_token WHERE tenant_id=123 AND deleted=0 AND ((user_id=133 AND user_type=2) OR (user_type=1 AND user_id IN (333,334,335)))),
(SELECT COUNT(*) FROM system_oauth2_refresh_token WHERE tenant_id=123 AND deleted=0 AND ((user_id=133 AND user_type=2) OR (user_type=1 AND user_id IN (333,334,335))))""")
    result['channel']=query('id appId code active',"""
SELECT c.id,g.app_id,c.code,IF(c.status=0 AND g.status=0,1,0)
FROM pay_channel c JOIN pay_channel_group g ON g.id=c.channel_group_id AND g.tenant_id=c.tenant_id
WHERE c.tenant_id=123 AND g.app_id=10 AND c.deleted=0 AND g.deleted=0 ORDER BY c.id""")
    assert [row['clue'] for row in result['inquiries']]==[36,36,36,37,37]
    assert [row['inquiry'] for row in result['consultation']]==[43,45]
    assert len(result['crm'])==2 and all(row['tenant']==123 and row['active']==1 for row in result['crm'])
    assert list(result['cleanup'][0].values())==[1,3,0,0,0,0]
    return result
if __name__=='__main__':
    report=collect()
    (out/'readback.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
    print({k:len(v) for k,v in report.items() if isinstance(v,list)})
