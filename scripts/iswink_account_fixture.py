"""Loopback-only iswink member QA. Reads return local fixtures. Never contacts other servers."""
import argparse
import json
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlsplit

TOKEN = "iswink-isolated-account-qa"
CONTACT = "alex@example.invalid"
MEMBER = dict(id=1001, nickname="Alex", email=CONTACT, level={"name": "Member"}, point=120)
DATES = dict(destination="Guilin", startDate="2027-05-12", endDate="2027-05-15")
SUMMARY = "Four days in Guilin and Yangshuo, with a morning on the Li River and an afternoon cycling through the countryside."
DAYS = [
    dict(day=1, title="Arrive in Guilin", desc="Settle in and take an evening walk around the lakes."),
    dict(day=2, title="Down the Li River", desc="Meet your host at the pier and take the boat to Yangshuo."),
    dict(day=3, title="The Yulong River by bike", desc="Cycle between rice fields and stop for lunch in Jiuxian."),
    dict(day=4, title="Back to Guilin", desc="Leave time for a bowl of rice noodles before the train."),
]
REQUEST = dict(id=21, **DATES, preOrderId=31, createTime="2027-01-10", travelerCount=2,
               status="PRE_ORDER_CREATED", budget="USD 1,500 – 2,000", email=CONTACT,
               preferences=json.dumps(["Local food", "Scenery"]), specialRequirements="An easy cycling route.")
HOST = dict(id=25, destination="Shanghai", startDate="2027-06-22", endDate="2027-06-22",
            createTime="2027-01-18", travelerCount=1, status="CONTACTING", isOwnItinerary=True,
            languageNeeds='["English"]', serviceTypes='["Cultural walks", "Food"]',
            ownItineraryDesc="Explore the old town in the morning and visit a local market.")
LINE = dict(id=33, currency="USD", **DATES, lineType=3, paymentType=2, lineStatus=1, amount=140000, prepaymentRatio=20,
            prepaymentAmount=28000, remainingAmount=112000, itineraryDetail=json.dumps(DAYS),
            assignments=[dict(id=45, serviceDate="2027-05-13", serviceProviderId=52, serviceType="River cruise",
                              timeSlot=1, actualPrice=14000)])
PREORDER = dict(id=31, currency="USD", no="P-50031", status=1, orderType=3, lines=[LINE], createTime="2027-01-12",
                itinerarySummary=SUMMARY, totalAmount=140000)
ORDER = dict(PREORDER, id=41, no="T-60041", status=1, onlineAmount=28000, thirdPartyAmount=112000,
             lines=[dict(LINE, id=43, lineStatus=5)])
LOGS = [
    dict(id=3, type=2, direction=1, content="Your itinerary is ready. Please check the dates and the proposed stops.", createTime="2027-01-12"),
    dict(id=2, type="MANUAL_INPUT", direction="INCOMING", content="A half-day cycling route would work well.", createTime="2027-01-11"),
]
ITEM = dict(id=53, spuId=78, spuName="Li River postcard collection", count=2, price=1200, payPrice=2400,
            afterSaleStatus=0, commentStatus=False, properties=[dict(valueName="Set of six")])
SHOP = dict(id=51, currency="USD", no="S-70051", status=20, createTime="2027-01-10", items=[ITEM],
            receiverName="Alex", receiverAreaName="Guilin", receiverDetailAddress="Hotel reception",
            totalPrice=2400, deliveryPrice=500, payPrice=2900, logisticsNo="TEST-001", logisticsName="Local delivery")
PAYMENT = dict(appId=501, currency="USD", appKey="travel", payPrice=LINE["prepaymentAmount"], payOrderId=101, status=0)
HOST_TEXTS = {
    "iw.service.hostFaq[0].q": "Can I book a host for one day?",
    "iw.service.hostFaq[0].a": "Select the same start and end date.",
    "iw.service.hostFaq[1].q": "Can I bring my own itinerary?",
    "iw.service.hostFaq[1].a": "Include your planned stops in the request.",
    "travel.companion.langOpts[0]": "English",
    "travel.companion.svcTypeOpts[1]": "Guide",
}


def fixture(key, query):
    selected = int(query.get("id", ["0"])[0])
    page = int(query.get("pageNo", ["1"])[0])
    if key == "promotion/site-text/list":
        return [dict(code=key, content=text) for key, text in HOST_TEXTS.items()]
    if key == "travel/payment/status":
        # No existing payment before the browser submits an order.
        return None
    if key == "travel/payment/app-id":
        return PAYMENT["appId"]
    if key == "pay/channel/get-enable-code-list":
        return ["wallet"] if query.get("appId") == [str(PAYMENT["appId"])] else []
    if selected == 404:
        return None
    if key == "member/user/get":
        return MEMBER
    if key == "product/favorite/get-count":
        return 3
    if key == "pay/wallet/get":
        return {"balance": 1200, "currency": "USD"}
    if key == "travel/inquiry/my-list":
        return [REQUEST, dict(REQUEST, id=22, destination="Beijing", status="NEW", preOrderId=None,
                              startDate="2027-08-01", endDate="2027-08-06", travelerCount=4)]
    if key == "travel/inquiry/get":
        return dict(REQUEST, preOrderId=None) if selected == 22 else REQUEST
    if key == "travel/escort-inquiry/get":
        return HOST
    if key == "travel/pre-order/get":
        return dict(PREORDER, id=32, status=4, orderId=41) if selected == 32 else PREORDER
    if key == "travel/order/get":
        if selected == 42:
            return dict(ORDER, id=42, lines=[dict(LINE, lineStatus=5, remainingAuditStatus=0)])
        if selected == 43:
            return dict(ORDER, id=43, no="T-60043", orderType=2, status=0, onlineAmount=0, thirdPartyAmount=0,
                        lines=[dict(LINE, id=44, lineType=2, paymentType=3, lineStatus=1)])
        return ORDER
    if key == "travel/communication-log/list-by-pre-order":
        return LOGS
    if key.endswith("/my-page"):
        item = {"escort-inquiry": HOST, "pre-order": PREORDER, "order": ORDER}[key.split("/")[1]]
        if key.endswith("escort-inquiry/my-page"):
            return {"list": [item] if page == 1 else [], "total": 21}
        return {"list": [item], "total": 1}
    if key == "pay/order/get":
        return {"id": 101, "no": "QA-PAY", "status": 10, "currency": "USD"}
    if key == "trade/order/page":
        rows = [SHOP] if query.get("status", ["20"])[0] == "20" else []
        return {"list": rows, "total": len(rows)}
    if key == "trade/order/get-detail":
        return dict(SHOP, id=selected, status={52: 0, 53: 30}.get(selected, 20))
    if key == "trade/order/get-express-track-list":
        return [dict(time="2027-01-12", content="Package in transit")]
    if key.endswith("/page"):
        return {"list": [], "total": 0}
    return []


class Handler(BaseHTTPRequestHandler):
    def reply(self, data, code=0):
        body = json.dumps({"code": code, "data": data, "msg": "Local QA"}).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Access-Control-Allow-Origin", f"http://127.0.0.1:{args.preview}")
        self.send_header("Access-Control-Allow-Headers", "tenant-id, terminal, authorization, content-type")
        self.send_header("Access-Control-Allow-Methods", "GET, OPTIONS")
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self.reply(None)

    def do_GET(self):
        parsed = urlsplit(self.path)
        key = parsed.path.removeprefix("/app-api/")
        args = parse_qs(parsed.query)
        if key.startswith(("member/user/", "travel/", "trade/", "pay/")) and self.headers.get("authorization") != TOKEN:
            return self.reply(None)
        if args.get("id") == ["503"]:
            return self.reply(None, 503)
        self.reply(fixture(key, args))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=3294)
    parser.add_argument("--preview", type=int, default=3295)
    args = parser.parse_args()
    ThreadingHTTPServer(("127.0.0.1", args.port), Handler).serve_forever()
