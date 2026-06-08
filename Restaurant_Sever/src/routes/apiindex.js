const express = require('express')
const cors = require('cors');
require('dotenv').config()
// Import middleware
const { checkToken } = require('../Middleware/JWTAction')
const { checkTokenAdmin } = require('../Middleware/JWTAdmin')
const { checkTokenOrder } = require('../Middleware/JWTOrder')
const uploadFile = require('../Middleware/Upload')
const { checkAuth } = require('../Middleware/checkAuth')
const { PayMethod } = require('../Middleware/PayMethod')
const { checkPhone, checkInfoBill } = require('../Middleware/checkPhone')
const { Respon } = require('../Middleware/Respon')
const { CheckPayOrder, OrderStatus } = require('../Middleware/CheckPayOrder')
const { checkAutoRep, OnAutoRep, AutoRepComment } = require('../Middleware/checkAutoRep')
const { checkOpen, OnOpen, checkStatus } = require('../Middleware/checkOpen')
// Import controllers
const ProductController = require('../Controllers/ProductController')
const UserController = require('../Controllers/UserController')
const OrderController = require('../Controllers/OrderController')
const BillController = require('../Controllers/BillController')
const ImgController = require('../Controllers/ImgController')
const CardController = require('../Controllers/CardController')
const NotifiController = require('../Controllers/NotifiController')
const ChatController = require('../Controllers/ChatController')
const CommentController = require('../Controllers/CommentController')
const RecommenderSystem = require('../Controllers/RecommenderSystem1')
// Import router
const chatbotRoutes = require('./chatbotRoutes')

let router = express.Router()

const apiRoute = (app) => {

  //AUTHENTICATION ROUTES
  router.post('/login', checkAuth, UserController.login)
  router.post('/loginadmin', UserController.loginAdmin)
  router.post('/sendotp', checkAuth, UserController.sendOTP)
  router.post('/sendotpregister', checkAuth, UserController.sendOTPRegister)
  router.post('/verifyotp', checkAuth, UserController.verifyOTP)
  router.post('/verifyregister', checkAuth, UserController.verifyOTPRegister)
 router.post('/forgotpassword', UserController.forgotPassword)
  router.post('/updatepassregister', checkPhone, UserController.updatePassRegister)
  router.post('/checkuser', UserController.checklogiUser)

  //USER MANAGEMENT ROUTES
  router.get('/getuserlogin', checkTokenAdmin, UserController.getUserLogin)
  router.get('/showaccount', UserController.showListUser)
  router.get('/showalluser', UserController.getAllUser)
  router.post('/showuser', UserController.getUser)
  router.post('/showuserid', UserController.getUserId)
  router.post('/createaccount', UserController.createAccount)
  router.put('/updateinfo', checkToken, UserController.updateUser)
  router.post('/updateavt', checkToken, uploadFile.single('file'), UserController.updateAvt)
  router.post('/addhistoryuser', checkToken, UserController.AddHistoryUser)
  router.put('/changepassword', checkToken, UserController.changePassword)

  //PRODUCT ROUTES
  // Display products
  router.get('/showproduct', ProductController.showProduct)
  router.get('/showbestseller', ProductController.showBestSeller)
  router.get('/showproductadmin', ProductController.showProductAdmin)
  router.post('/showproductid', ProductController.showProductId)
  router.post('/showproducttypes', ProductController.showProductType)
  router.post('/showproductcate', ProductController.showProductCate)
  router.get('/getproducthottrend', checkTokenAdmin, BillController.getProductHottrend)
  router.get('/showlenghtproduct', ProductController.showLenghtProduct)
  router.get('/showdetailproduct', ProductController.showDetailProduct)

  router.post('/add-history', ProductController.addHistory)

  // Manage products (Admin)
  router.post('/createproduct', checkToken, uploadFile.single('file'), ProductController.createProduct)
  router.put('/updateproduct', checkToken, uploadFile.single('fileupdate'), ProductController.updateProduct)
  router.put('/editproduct', checkToken, ProductController.editProduct)
  router.post('/deleteproduct', ProductController.deleteproduct)
  router.put('/updatevisible', ProductController.updateVisible)
  router.post('/createdetailproduct', ProductController.createDetailProduct)
  router.put('/updatedetailproduct', ProductController.updateDetailProduct)
  router.post('/deletedetailproducts', ProductController.deleteDetailProduct)

  //CATEGORY ROUTES
  router.get('/showcategori', ProductController.showCategori)
  router.get('/filtercategori', ProductController.filterCategori)
  router.get('/showbestellerCategoris', ProductController.showBestSellerCate)
  router.put('/updatecategori', ProductController.updateCategori)
  router.post('/createcategori', ProductController.createCategori)
  router.post('/deletecategoris', ProductController.deleteCategoris)

  //TYPE & DETAIL TYPES ROUTES
  router.get('/showtype', ProductController.showType)
  router.get('/showtypeadmin', ProductController.showTypeAdmin)
  router.get('/showtypeorder', ProductController.showTypeOrder)
  router.get('/showdetailtypes', ProductController.showDetailType)
  router.post('/createtypes', ProductController.createType)
  router.put('/updatetype', ProductController.updateType)
  router.post('/deletetype', ProductController.deleteType)
  router.post('/createdetailtypes', ProductController.createDetailType)
  router.put('/updatedetailtype', ProductController.updateDetailType)
  router.post('/deletedetailtype', ProductController.deleteDetailType)

  //TABLE MANAGEMENT ROUTES
  router.get('/showtable', ProductController.showTable)
  router.get('/showtableqr', ProductController.showTableQR)
  router.post('/createtable', checkToken, OrderController.createTable)
  router.post('/deletetable', checkToken, OrderController.deleteTable)
  router.put('/updatetable', OrderController.updateTable)

  //ORDER ROUTES
  router.post('/createqr', checkToken, OrderController.createQR)
  router.get('/getproductorder', checkTokenOrder, OrderController.getProductOrder)
  router.get('/getcateorder', checkTokenOrder, OrderController.getCateOrder)
  router.get('/getbillorder', checkTokenOrder, OrderController.showBillOrder)
  router.get('/getproductbillorder', checkTokenOrder, OrderController.showProductOrder)
  router.get('/getproductbillordertable/:IdTable', checkTokenOrder, OrderController.showProductOrderAdmin)
  router.post('/filterproductcate', checkTokenOrder, OrderController.fillterProductCate)
  router.post('/createbillorder', checkTokenOrder, OrderController.createBillOrder)
  router.put('/deleteproductorder', OrderController.deleteProductOrder)
  router.put('/updatebillorder', OrderController.updateBillOrder)
  router.post('/showbillorderuser', OrderController.showBillOrderUser)

  //BILL ROUTES
  router.post('/createbill', checkInfoBill, checkToken, checkOpen, PayMethod, BillController.createBill)
  router.put('/updatebill', checkToken, BillController.updateBill)
  router.get('/showbill', checkTokenAdmin, BillController.showBill)
  router.get('/getbill', checkTokenAdmin, BillController.getBill)
  router.post('/showbilluser', checkToken, BillController.showBillUser)
  router.post('/showallbill', checkToken, BillController.showAllBill)
  router.post('/showproductbill', checkToken, BillController.showProductBill)
  router.get('/getallpricebill', checkTokenAdmin, BillController.getPriceBillDate)
  router.get('/getallbilldate', checkTokenAdmin, BillController.getAllBillDate)
  router.get('/getinfobillproduct', checkTokenAdmin, BillController.AllBIll)
  router.get('/countbill', BillController.CountBill)
  router.get('/sumtotalprice', BillController.TotalPrice)

  //PAYMENT ROUTES
  router.post('/payment', PayMethod)
  router.post('/callback', Respon, BillController.UpdatePayBill)
  router.get('/checkPayMethod', CheckPayOrder, BillController.UpdatePayBill)
  router.post('/CheckPayOrder', CheckPayOrder)
  router.post('/apites1', OrderStatus)

  //COMMENT ROUTES
  router.post('/createcomment', checkToken, AutoRepComment, CommentController.createComment)
  router.get('/showcomment', CommentController.showComment)
  router.post('/showcommentorder', CommentController.showComment)
  router.get('/showcommentuser', checkTokenAdmin, CommentController.showCommentUser)
  router.post('/showcommentadmin', checkToken, CommentController.showCommentAdmin)
  router.post('/repcomment', checkToken, CommentController.createRepComment)
  router.post('/filtercomment', checkTokenAdmin, CommentController.filterComment)
  router.post('/checkAutoRep', checkToken, checkAutoRep)
  router.post('/onautorepcomment', checkToken, OnAutoRep)

  router.post('/updaterepcomment', checkTokenAdmin, CommentController.updateRepComment)

  //CART ROUTES
  router.post('/addcard', checkTokenAdmin, CardController.addCard)
  router.delete('/deletecard', checkTokenAdmin, CardController.deleteCard)
  router.get('/showcard', checkTokenAdmin, CardController.showCard)
  router.get('/showlengthcard', checkTokenAdmin, CardController.showLengthCard)

  //VOUCHER ROUTES
  router.get('/showallvoucher', UserController.getAllVoucher)
  router.post('/createvoucher', UserController.createVoucher)
  router.post('/checkvoucher', checkTokenAdmin, ProductController.voucher)
  router.delete('/deletevoucher/:IdVoucher', ProductController.deleteVoucher)

  //MENU ROUTES
  router.get('/showmenu', ProductController.showMenu)
  router.post('/createmenu', ProductController.createMenu)
  router.delete('/deletemenu/:IdMenu', ProductController.deleteMenu)

  //IMAGE ROUTES
  router.get('/header/:slide', ImgController.HeaderSlide)
  router.get('/bodyimg/:img', ImgController.BodyImg)
  router.get('/video/:video', ImgController.Video)
  router.get('/avtuser/:user', ImgController.Avt)
  router.get('/showslide', ImgController.getAllSlide)
  router.get('/showslidemini', ImgController.getAllSlideMini)
  router.get('/showimgbody', ImgController.getAllImgBody)
  router.get('/showimgpagenew', ImgController.getAllImgPageNew)
  router.get('/showimgproduct/:product', ImgController.getImgProduct)
  router.put('/updateslider', uploadFile.single('fileupdate'), ImgController.updateSlider)
  router.put('/updatelinkytb', ImgController.updateLinkYoutube)

  //NOTIFICATION & CHAT ROUTES
  router.get('/shownotifi', checkTokenAdmin, NotifiController.ShowNotifi)
  router.post('/updatenoti', checkToken, NotifiController.updateNoti)
  router.get('/sendnoti', checkTokenAdmin, NotifiController.deleteNoti)
  router.post('/showallchat', checkToken, ChatController.getAlUserChat)
  router.post('/showchat', checkToken, ChatController.getChat)
  router.post("/showchatMobile", checkToken, ChatController.getChatMobile);

  //CHATBOT ROUTES
  router.use('/chatbot', chatbotRoutes)

  // SYSTEM ROUTES
  router.post('/checkstatus', checkToken, checkStatus)
  router.post('/onOpen', checkToken, OnOpen)
  router.get('/recommendersystem', checkTokenAdmin, RecommenderSystem.RecommenderSystem)

  // Configure CORS and API base path
  return (
    app.use(cors({
      origin: [process.env.IP_CLIENT, 'http://localhost:3000']
    })),
    app.use('/api/v12/', router)
  );
}

module.exports = apiRoute
