/* Vitamin QN - nhận thông báo đẩy. Không lưu đệm trang (mỗi lần mở app luôn lấy bản mới nhất). */
var API="https://script.google.com/macros/s/AKfycbz8RRSeaXyLd5-L3sNZhkektCMdzMPtYSDCMVkvrX1zEq7HqkRkI7PhIpeslQ8ICKJ6/exec";
self.addEventListener("install",function(e){self.skipWaiting();});
self.addEventListener("activate",function(e){e.waitUntil(self.clients.claim());});
function hoiTin(){
  var mac={title:"Tiến độ job Vitamin",body:"Bạn có cập nhật mới. Mở app để xem.",url:"/tien-do.html"};
  return self.registration.pushManager.getSubscription().then(function(sub){
    if(!sub)return mac;
    var ctl=typeof AbortController!=="undefined"?new AbortController():null,to=setTimeout(function(){if(ctl)ctl.abort();},4500);
    return fetch(API,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({fn:"tinDay",a:[sub.endpoint]}),signal:ctl?ctl.signal:undefined})
      .then(function(r){return r.json();}).then(function(j){clearTimeout(to);return (j&&j.v&&j.v.title)?j.v:mac;});
  }).catch(function(){return mac;});
}
self.addEventListener("push",function(e){
  e.waitUntil(hoiTin().then(function(t){
    return self.registration.showNotification(t.title,{body:t.body,icon:"/icon-192.png",badge:"/icon-192.png",tag:"vtm",renotify:true,data:{url:t.url||"/tien-do.html"}});
  }));
});
self.addEventListener("notificationclick",function(e){
  e.notification.close();
  var url=(e.notification.data&&e.notification.data.url)||"/tien-do.html";
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(function(ds){
    for(var i=0;i<ds.length;i++){if(ds[i].url.indexOf("/tien-do")>=0&&"focus" in ds[i])return ds[i].focus();}
    return self.clients.openWindow(url);
  }));
});
