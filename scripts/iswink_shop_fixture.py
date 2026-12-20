"""Read-only, loopback-only examples for the shop and member previews."""
import argparse
import json
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit, parse_qs

from iswink_account_fixture import fixture, TOKEN, MEMBER, CONTACT, SHOP, ITEM

PORT = 3296
PREVIEW = 3297
if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=PORT)
    parser.add_argument("--preview", type=int, default=PREVIEW)
    args = parser.parse_args()
    PORT, PREVIEW = args.port, args.preview

ROOT = Path(__file__).resolve().parents[1]
PHOTOS = {
    "river": "assets/images/iswink/jade-mist.webp",
    "tea": "assets/images/iswink/chengdu-tea.webp",
    "wall": "assets/imgs/beijing-home.webp",
}
BASE = f"http://127.0.0.1:{PORT}/app-api/prints/"
DATE = "2027-01-04 09:30:00"
COUNTRY = dict(id=10, name="United Kingdom", phonecode="44")
ADDRESS = dict(id=61, name="Alex", lastName="Taylor", countryPhoneCode="+44", mobile="7700900001",
               email=CONTACT, areaName="London, United Kingdom", stateId=12, countryId=10, areaId=13,
               cityId=13, detailAddress="Example Street", detailAddress2="Flat 12",
               houseNumber="16", postCode="SW1A 1AA", defaultStatus=True)
COUPON = dict(id=71, name="Travel print collection", status=1, discountType=1, discountPrice=500, usePrice=2000,
              validStartTime="2027-01-01", validEndTime="2027-12-31", productScope=1, productScopeValues=[], canTake=True)
SKU = dict(id=80, stock=5, price=1200, marketPrice=1500, properties=[
    dict(propertyId=1, valueId=1, propertyName="Size", valueName="A5")])
PRODUCTS = []
for index, (name, photo) in enumerate([("Morning on the Li River", "river"), ("Tea in Chengdu", "tea"), ("Beijing in spring", "wall")]):
    price = [1200, 1600, 1800][index]
    sku = dict(SKU, id=80 + index * 2, price=price, picUrl=BASE + photo)
    large = dict(sku, id=sku["id"] + 1, price=price + 500, properties=[
        dict(propertyId=1, valueId=2, propertyName="Size", valueName="A4")])
    PRODUCTS.append(dict(id=78 + index, name=name, categoryId=11, categoryName="Art prints", brandName="iswink",
                         introduction="A print from the China travel collection. Choose a size for your frame.",
                         description="<p>Printed on matte paper. Frame not included.</p>",
                         price=price, marketPrice=1500 if not index else price, stock=10, picUrl=BASE + photo,
                         sliderPicUrls=[], skus=[sku, large], propertyList=[], specType=True, salesCount=0))
FAVOURITES = [dict(id=n+1, spuId=p["id"], spuName=p["name"], picUrl=p["picUrl"], price=p["price"]) for n,p in enumerate(PRODUCTS)]
CART = [dict(id=90+i, count=1, selected=True, spu=p, sku=p["skus"][0]) for i,p in enumerate(PRODUCTS[:2])]
RET = dict(id=101, no="R-00101", status=20, createTime=DATE, orderId=53, orderNo="S-70053", orderItemId=53,
           way=20, count=2, spuName=PRODUCTS[0]["name"], picUrl=BASE+"river", spuId=78, refundPrice=2400,
           applyReason="Wrong size", applyDescription="I ordered A5 and received A4.")
LEVELS = [dict(name=label, level=n + 1, experience=n*500, discountPercent=n*5)
          for n,label in enumerate(["Member","Silver","Gold"])]


def rows(items):
    return {"list": items, "total": len(items)}


def offers(key, q):
    selected = int(q.get("id", ["0"])[0])
    now = int(time.time()*1000)
    item = dict(spuId=78, skuId=80, name="Morning on the Li River", stock=5, picUrl=BASE+"river",
                startTime=now-86400000, endTime=now+86400000, marketPrice=1500, singleLimitCount=2)
    group = dict(item, id=301, userSize=4, combinationPrice=1000,
                 products=[dict(skuId=80, stock=4, combinationPrice=1000)])
    sale = dict(item, id=302, totalStock=20, seckillPrice=900,
                products=[dict(skuId=80, stock=3, seckillPrice=900)])
    invite = dict(item, id=303, bargainFirstPrice=1200, bargainMinPrice=800)
    slots = [dict(id=11, startTime="00:00:00",endTime="11:59:59"),
             dict(id=12, startTime="12:00:00",endTime="23:59:59")]
    if key == "promotion/seckill-config/list":
        return slots
    if key == "promotion/seckill-activity/get-now":
        return dict(config=slots[0],activities=[sale])
    for slug, offer in [("combination",group),("seckill",sale),("bargain",invite)]:
        if key == f"promotion/{slug}-activity/page":
            if q.get("configId") == ["12"] or q.get("pageNo",["1"]) != ["1"]:
                return rows([])
            return rows([offer,dict(offer, id=offer["id"]+100,spuId=79,name=PRODUCTS[1]["name"],picUrl=BASE+"tea"),
                         dict(offer, id=offer["id"]+200,spuId=80,name=PRODUCTS[2]["name"],picUrl=BASE+"wall")])
        if key == f"promotion/{slug}-activity/get-detail":
            index=(selected-offer["id"])//100
            if index not in range(3) or (selected-offer["id"])%100:
                return None
            product=PRODUCTS[index]
            variant=product["skus"][0]["id"]
            return dict(offer,id=selected,name=product["name"],picUrl=product["picUrl"],spuId=product["id"],
                        skuId=variant,products=[dict(p,skuId=variant) for p in offer.get("products",[])])
    if key == "promotion/bargain-record/page":
        return rows([])
    if key == "promotion/bargain-record/get-detail":
        if selected not in range(401,407):
            return None
        return dict(id=selected,activityId=303,userId=1002 if selected==402 else MEMBER["id"],
                    status=2 if selected in (403,404,405) else 3 if selected==406 else 1,
                    bargainPrice=800 if selected>=403 else 950,orderId=52 if selected in (404,405) else None,
                    payStatus=selected==405)
    if key == "promotion/bargain-help/list":
        return [dict(userId=1003,nickname="Sam",reducePrice=250,createTime=DATE)]
    return []


def shop(key, q):
    selected = int(q.get("id", ["0"])[0])
    if key.startswith(("promotion/seckill-","promotion/bargain-","promotion/combination-activity")):
        return offers(key,q)
    if key == "member/user/get":
        return dict(MEMBER, level=LEVELS[1], point=320)
    if key == "product/category/list/top":
        return [dict(id=10, name="Prints", childCategory=[dict(id=11,name="Art prints")])]
    if key in ("product/spu/list-by-ids", "product/spu/page"):
        items = [p for p in PRODUCTS if q.get("keyword", [""])[0].lower() in p["name"].lower()]
        if q.get("sortField") == ["price"] and q.get("sortAsc") == ["false"]:
            items.reverse()
        return items if key.endswith("ids") else rows(items)
    if key == "product/spu/get-detail":
        return next((p for p in PRODUCTS if p["id"] == selected), None)
    if key == "product/favorite/exits":
        return False
    if key in ("product/browse-history/page", "product/favorite/page"):
        return rows(FAVOURITES)
    if key == "product/comment/page":
        return rows([])
    if key == "promotion/coupon-template/list":
        return [COUPON]
    if key in ("promotion/coupon/page","promotion/coupon-template/page"):
        return rows([COUPON, dict(COUPON,id=72,name="Postcards",discountType=2,discountPercent=85,usePrice=0)]) if q.get("status",["1"]) == ["1"] else rows([])
    if key == "member/address/list":
        return [ADDRESS, dict(ADDRESS,id=62,detailAddress="Sample Road",houseNumber="24",defaultStatus=False)]
    if key == "system/area/getAreaCountry":
        return [COUNTRY]
    if key == "system/area/getAreaStateByCountryId":
        return [dict(id=12,name="Greater London",leaf=False)]
    if key == "system/area/getAreaCityByStateId":
        return [dict(id=13,name="London")]
    if key == "trade/cart/list":
        return {"validList":CART,"invalidList":[]}
    if key == "trade/order/settlement":
        total = sum(int(values[0]) * int(q[name.replace("productPrice","count")][0]) for name,values in q.items() if name.endswith(".productPrice"))
        discount = 500 if q.get("couponId") else 0
        points = 100 if q.get("pointStatus") == ["true"] else 0
        return dict(appId=1,totalPoint=320,coupons=[COUPON],items=[],price=dict(totalPrice=total,
                    payPrice=total-discount-points+400,couponPrice=discount,pointPrice=points,deliveryPrice=400))
    if key == "trade/order/get-detail":
        return dict(SHOP,id=selected,no="S-700" + str(selected),items=[dict(ITEM,orderId=selected,properties=SKU["properties"],picUrl=BASE+"river",spuName=PRODUCTS[0]["name"])],
                    payOrderId=105,payPrice=2800,deliveryPrice=400,status={52:0,53:30}.get(selected,20))
    if key == "pay/channel/get-enable-code-list":
        return ["wallet","paypal","mock"]
    if key == "trade/config/get":
        return dict(afterSaleReturnReasons=["Damaged in transit"],afterSaleRefundReasons=["Wrong size","Wrong item"])
    if key == "trade/after-sale/page":
        return rows([RET])
    if key == "trade/after-sale/get":
        return RET
    if key == "trade/after-sale-log/list":
        return [dict(id=1,content="Your return has been approved. Please enter your tracking number.",createTime=DATE)]
    if key == "trade/delivery/express/list":
        return [dict(id=1,name="Local delivery")]
    if key == "pay/wallet/get":
        return dict(balance=12600)
    if key in ("pay/wallet-transaction/page","member/point/record/page","member/experience-record/page"):
        return rows([dict(id=1,price=12600,point=320,experience=500,createTime=DATE,title="Welcome credit")])
    if key == "member/level/list":
        return LEVELS
    if key == "member/sign-in/record/get-summary":
        return dict(continuousDay=3,todaySignIn=False,totalDay=4)
    if key == "member/sign-in/config/list":
        return [dict(day=i,point=i*5) for i in range(1,8)]
    if key == "promotion/combination-record/get-head-list":
        return [dict(id=91,orderId=51,picUrl=BASE+"tea",spuName="Tea in Chengdu",combinationPrice=1500,
                     userSize=4,userCount=2,expireTime=1830400000000,status=0)] if q.get("status")==["0"] else []
    if key == "promotion/combination-record/get-detail":
        return dict(memberRecords=[dict(id=1),dict(id=2)])
    if key == "travel/escort-inquiry/my-page":
        return fixture(key,q)
    if key.endswith("/page"):
        return rows([])
    return []


class Handler(BaseHTTPRequestHandler):
    def respond(self, body, mime="application/json"):
        self.send_response(200)
        self.send_header("Content-Type",mime)
        self.send_header("Content-Length",str(len(body)))
        self.send_header("Access-Control-Allow-Origin",f"http://127.0.0.1:{PREVIEW}")
        self.send_header("Access-Control-Allow-Headers","tenant-id, terminal, authorization, content-type")
        self.send_header("Access-Control-Allow-Methods","GET, OPTIONS")
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self.respond(b"")

    def do_GET(self):
        target = urlsplit(self.path)
        key = target.path.removeprefix("/app-api/")
        image = PHOTOS.get(key.removeprefix("prints/"))
        if image:
            return self.respond((ROOT / image).read_bytes(), "image/webp")
        if key.startswith(("member/user/","trade/after-sale","member/address","pay/wallet","trade/order/get-detail")) and self.headers.get("authorization") != TOKEN:
            return self.respond(b'{"code": 0, "data": null}')
        data = shop(key, parse_qs(target.query))
        self.respond(json.dumps(dict(code=0,data=data)).encode())


if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", PORT),Handler).serve_forever()
