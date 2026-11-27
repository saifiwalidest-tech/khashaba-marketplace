import React, { useState } from 'react';
import { X, Trash2, CreditCard, CheckCircle2, ShieldCheck, AlertCircle, ShoppingBag, Truck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';
import { useToast } from '../context/ToastContext';

export default function CartDrawer({ setActiveTab }) {
  const { cartItems, totalItemsCount, subtotal, isCartOpen, setIsCartOpen, removeFromCart, updateQuantity, clearCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const { t, isRtl } = useLang();
  const { showToast } = useToast();

  const [checkoutStep, setCheckoutStep] = useState('cart'); // 'cart', 'checkout', 'success'
  const [shippingWilaya, setShippingWilaya] = useState('07 - بسكرة');
  const [shippingAddress, setShippingAddress] = useState('');
  const [phone, setPhone] = useState(user?.phone || '');
  const [paymentMethod, setPaymentMethod] = useState('CIB_SATIM');
  const [isAdvance, setIsAdvance] = useState(false);
  const [loading, setLoading] = useState(false);
  const [orderResult, setOrderResult] = useState(null);

  if (!isCartOpen) return null;

  const isBiskra = shippingWilaya.includes('07');
  const shippingFee = isBiskra ? 6000 : 18000;
  const vat = Math.round((subtotal + shippingFee) * 0.19);
  const totalAmount = subtotal + shippingFee + vat;

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showToast('يرجى تسجيل الدخول أولاً لإتمام الطلب', 'warning');
      setIsCartOpen(false);
      setActiveTab('auth');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('khashaba_token');
      // 1. Create order
      const res = await fetch('/api/orders/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          items: cartItems,
          shippingAddress: shippingAddress || 'مقر العميل',
          wilaya: shippingWilaya,
          phone,
          paymentMethod,
          isAdvancePayment: isAdvance
        })
      });
      const data = await res.json();
      if (!data.success) {
        showToast(data.message || 'خطأ في إنشاء الطلب', 'error');
        setLoading(false);
        return;
      }

      const createdOrder = data.order;

      // 2. Process sandbox payment if online payment selected
      if (paymentMethod === 'CIB_SATIM' || paymentMethod === 'EDAHABIA') {
        const payRes = await fetch('/api/payments/process-sandbox', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            orderId: createdOrder.id,
            paymentMethod,
            amountDzd: createdOrder.totalAmountDzd,
            cardNumber: '6280 4400 1234 5678'
          })
        });
        const payData = await payRes.json();
        setOrderResult({ ...createdOrder, txnId: payData.transaction?.transactionId });
      } else {
        setOrderResult(createdOrder);
      }

      clearCart();
      setCheckoutStep('success');
    } catch (err) {
      console.error('Checkout error:', err);
      alert('حدث خطأ أثناء الاتصال بالخادم');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-xs flex justify-end transition-opacity">
      <div className={`w-full max-w-md bg-white dark:bg-[#1a211e] text-[#252D2A] dark:text-[#F5F1E8] h-full shadow-2xl flex flex-col justify-between overflow-y-auto animate-in slide-in-from-${isRtl ? 'left' : 'right'} duration-200`}>
        
        {/* Header */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between bg-[#173F35] text-white">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#BA824A]" />
            <h3 className="font-bold text-sm">
              {checkoutStep === 'cart' ? 'سلة المشتريات' : (checkoutStep === 'checkout' ? 'إتمام الطلب والدفع' : 'تأكيد العملية')}
            </h3>
            <span className="text-xs bg-[#4C956C] px-2 py-0.5 rounded-full font-mono">{totalItemsCount}</span>
          </div>
          <button onClick={() => setIsCartOpen(false)} className="p-1 rounded-lg hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 p-4 overflow-y-auto">
          {checkoutStep === 'cart' && (
            <>
              {cartItems.length === 0 ? (
                <div className="text-center py-16 space-y-4">
                  <ShoppingBag className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto" />
                  <p className="text-sm text-gray-500">سلة المشتريات فارغة حالياً</p>
                  <button
                    onClick={() => { setIsCartOpen(false); setActiveTab('products'); }}
                    className="px-4 py-2 bg-[#173F35] text-white dark:bg-[#4C956C] rounded-lg text-xs font-bold"
                  >
                    تصفح سوق المنتجات المستدامة
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {cartItems.map((item) => (
                    <div key={item.productId} className="flex gap-3 p-3 bg-gray-50 dark:bg-[#252D2A] rounded-xl border border-gray-200 dark:border-gray-700">
                      {item.image && (
                        <img src={item.image} alt={item.title} className="w-16 h-16 object-cover rounded-lg shrink-0" />
                      )}
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-bold line-clamp-1">{item.title}</h4>
                        <p className="text-xs text-[#BA824A] font-bold mt-1">
                          {item.unitPriceDzd.toLocaleString()} دج
                        </p>
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center border border-gray-300 dark:border-gray-600 rounded-lg overflow-hidden text-xs">
                            <button
                              onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                              className="px-2 py-0.5 bg-gray-100 dark:bg-gray-800"
                            >
                              -
                            </button>
                            <span className="px-2 py-0.5 font-bold">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                              className="px-2 py-0.5 bg-gray-100 dark:bg-gray-800"
                            >
                              +
                            </button>
                          </div>
                          <button
                            onClick={() => removeFromCart(item.productId)}
                            className="text-red-500 hover:text-red-700 p-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {checkoutStep === 'checkout' && (
            <form id="checkout-form" onSubmit={handleCheckout} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold mb-1">ولاية التسليم</label>
                <select
                  value={shippingWilaya}
                  onChange={(e) => setShippingWilaya(e.target.value)}
                  className="w-full p-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#252D2A]"
                >
                  <option value="07 - بسكرة">07 - بسكرة (Pilot Hub - تسليم سريع)</option>
                  <option value="05 - باتنة">05 - باتنة</option>
                  <option value="16 - الجزائر العاصمة">16 - الجزائر العاصمة</option>
                  <option value="31 - وهران">31 - وهران</option>
                  <option value="25 - قسنطينة">25 - قسنطينة</option>
                  <option value="30 - ورقلة">30 - ورقلة</option>
                </select>
              </div>

              <div>
                <label className="block font-bold mb-1">العنوان التفصيلي وموقع الورشة</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: المنطقة الصناعية، طريق سيدي عقبة..."
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  className="w-full p-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#252D2A]"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">رقم الهاتف للتنسيق اللوجستي</label>
                <input
                  type="tel"
                  required
                  placeholder="+213 661 ..."
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full p-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#252D2A]"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">طريقة الدفع الوطنية</label>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 p-2.5 rounded-lg border border-gray-300 dark:border-gray-700 cursor-pointer hover:border-[#4C956C]">
                    <input
                      type="radio"
                      name="payment"
                      value="CIB_SATIM"
                      checked={paymentMethod === 'CIB_SATIM'}
                      onChange={() => setPaymentMethod('CIB_SATIM')}
                    />
                    <CreditCard className="w-4 h-4 text-[#4C956C]" />
                    <span className="font-semibold">البطاقة البنكية CIB (شبكة SATIM)</span>
                  </label>

                  <label className="flex items-center gap-2 p-2.5 rounded-lg border border-gray-300 dark:border-gray-700 cursor-pointer hover:border-[#4C956C]">
                    <input
                      type="radio"
                      name="payment"
                      value="EDAHABIA"
                      checked={paymentMethod === 'EDAHABIA'}
                      onChange={() => setPaymentMethod('EDAHABIA')}
                    />
                    <CreditCard className="w-4 h-4 text-amber-500" />
                    <span className="font-semibold">البطاقة الذهبية (بريد الجزائر)</span>
                  </label>

                  <label className="flex items-center gap-2 p-2.5 rounded-lg border border-gray-300 dark:border-gray-700 cursor-pointer hover:border-[#4C956C]">
                    <input
                      type="radio"
                      name="payment"
                      value="BANK_TRANSFER"
                      checked={paymentMethod === 'BANK_TRANSFER'}
                      onChange={() => setPaymentMethod('BANK_TRANSFER')}
                    />
                    <span className="font-semibold">تحويل بنكي رسمي (BNA Biskra RIB)</span>
                  </label>

                  <label className="flex items-center gap-2 p-2.5 rounded-lg border border-gray-300 dark:border-gray-700 cursor-pointer hover:border-[#4C956C]">
                    <input
                      type="radio"
                      name="payment"
                      value="CASH_ON_DELIVERY"
                      checked={paymentMethod === 'CASH_ON_DELIVERY'}
                      onChange={() => setPaymentMethod('CASH_ON_DELIVERY')}
                    />
                    <Truck className="w-4 h-4 text-blue-500" />
                    <span className="font-semibold">الدفع عند التسليم والمعاينة المباشرة</span>
                  </label>
                </div>
              </div>

              <div className="p-3 bg-amber-50 dark:bg-amber-950/20 rounded-lg border border-amber-200 dark:border-amber-800 text-[11px] text-amber-800 dark:text-amber-200 space-y-1">
                <div className="flex items-center gap-1 font-bold">
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                  <span>بيئة الدفع الآمنة (GIE Monétique Sandbox)</span>
                </div>
                <p>يتم اختبار الدفع في بيئة المحاكاة الرسمية دون خصم أموال حقيقية لحين الربط المباشر مع مزود الدفع.</p>
              </div>
            </form>
          )}

          {checkoutStep === 'success' && orderResult && (
            <div className="text-center py-8 space-y-4 text-xs">
              <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto animate-bounce" />
              <h3 className="text-base font-bold text-[#173F35] dark:text-[#4C956C]">
                تم تأكيد وتسجيل الطلب بنجاح!
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                رقم التتبع الخاص بك هو:
              </p>
              <div className="p-3 bg-gray-100 dark:bg-gray-800 rounded-xl font-mono text-sm font-bold text-[#BA824A]">
                {orderResult.orderNumber}
              </div>

              {orderResult.txnId && (
                <p className="text-[11px] text-gray-500">
                  مرجع العملية: <span className="font-mono">{orderResult.txnId}</span>
                </p>
              )}

              <div className="p-3 bg-green-50 dark:bg-green-950/30 rounded-xl text-green-800 dark:text-green-300 border border-green-200 dark:border-green-800">
                🌱 المساهمة البيئية: ما يعادل <strong>{orderResult.woodRecoveredKgEquivalent} كغ</strong> من الخشب المعاد تثمينه وحفظه من الانبعاثات!
              </div>

              <div className="pt-4 flex flex-col gap-2">
                <button
                  onClick={() => {
                    setIsCartOpen(false);
                    setCheckoutStep('cart');
                    setActiveTab('tracking');
                  }}
                  className="w-full py-2.5 bg-[#173F35] text-white dark:bg-[#4C956C] rounded-xl font-bold"
                >
                  متابعة حالة الطلب والشحن مباشرة
                </button>
                <button
                  onClick={() => {
                    setIsCartOpen(false);
                    setCheckoutStep('cart');
                    setActiveTab('products');
                  }}
                  className="w-full py-2 border border-gray-300 dark:border-gray-700 rounded-xl font-bold"
                >
                  مواصلة التسوق
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer Summary & Action */}
        {checkoutStep !== 'success' && cartItems.length > 0 && (
          <div className="p-4 border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-[#202925] space-y-3">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-500">المجموع الفرعي:</span>
                <span className="font-bold">{subtotal.toLocaleString()} دج</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">الشحن من قطب بسكرة:</span>
                <span className="font-bold">{shippingFee.toLocaleString()} دج</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">الرسم على القيمة المضافة (TVA 19%):</span>
                <span className="font-bold">{vat.toLocaleString()} دج</span>
              </div>
              <div className="flex justify-between text-sm font-black pt-2 border-t border-gray-200 dark:border-gray-700 text-[#173F35] dark:text-[#4C956C]">
                <span>المبلغ الإجمالي الواجب سداده:</span>
                <span>{totalAmount.toLocaleString()} دج</span>
              </div>
            </div>

            {checkoutStep === 'cart' ? (
              <button
                onClick={() => setCheckoutStep('checkout')}
                className="w-full py-3 bg-[#173F35] hover:bg-[#4C956C] text-white rounded-xl font-bold text-xs transition-colors shadow-md flex items-center justify-center gap-2"
              >
                <span>متابعة إتمام الطلب</span>
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setCheckoutStep('cart')}
                  className="w-1/3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl font-bold text-xs"
                >
                  رجوع
                </button>
                <button
                  form="checkout-form"
                  type="submit"
                  disabled={loading}
                  className="w-2/3 py-2.5 bg-[#173F35] hover:bg-[#4C956C] text-white rounded-xl font-bold text-xs transition-colors shadow-md disabled:opacity-50"
                >
                  {loading ? 'جاري المعالجة...' : 'تأكيد الدفع والطلب'}
                </button>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
