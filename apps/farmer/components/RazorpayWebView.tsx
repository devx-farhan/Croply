import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';

interface Props {
  orderId: string;
  amount: number; // in rupees (for display and Razorpay amount * 100)
  keyId: string;
  farmerName: string;
  onSuccess: (paymentId: string, orderId: string, signature: string) => void;
  onFailure: (reason: string) => void;
}

function buildHtml(orderId: string, amount: number, keyId: string, farmerName: string): string {
  const safeName = JSON.stringify(farmerName);
  return `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
</head>
<body style="margin:0;background:#fff;">
  <script>
    (function () {
      var options = {
        key: '${keyId}',
        amount: ${amount * 100},
        currency: 'INR',
        name: 'Croply',
        description: 'Expert Visit Booking',
        order_id: '${orderId}',
        prefill: { name: ${safeName} },
        theme: { color: '#16A34A' },
        handler: function (response) {
          window.ReactNativeWebView.postMessage(JSON.stringify({
            success: true,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_signature: response.razorpay_signature
          }));
        },
        modal: {
          ondismiss: function () {
            window.ReactNativeWebView.postMessage(JSON.stringify({
              success: false,
              reason: 'Payment cancelled'
            }));
          }
        }
      };
      var rzp = new Razorpay(options);
      rzp.on('payment.failed', function (response) {
        window.ReactNativeWebView.postMessage(JSON.stringify({
          success: false,
          reason: response.error.description || 'Payment failed'
        }));
      });
      rzp.open();
    })();
  </script>
</body>
</html>`;
}

export function RazorpayWebView({ orderId, amount, keyId, farmerName, onSuccess, onFailure }: Props) {
  const html = buildHtml(orderId, amount, keyId, farmerName);

  const handleMessage = (event: WebViewMessageEvent) => {
    try {
      const data = JSON.parse(event.nativeEvent.data) as {
        success: boolean;
        razorpay_payment_id?: string;
        razorpay_order_id?: string;
        razorpay_signature?: string;
        reason?: string;
      };
      if (data.success && data.razorpay_payment_id && data.razorpay_order_id && data.razorpay_signature) {
        onSuccess(data.razorpay_payment_id, data.razorpay_order_id, data.razorpay_signature);
      } else {
        onFailure(data.reason ?? 'Payment failed');
      }
    } catch {
      onFailure('Payment failed');
    }
  };

  return (
    <View style={styles.container}>
      <WebView
        source={{ html }}
        onMessage={handleMessage}
        javaScriptEnabled
        domStorageEnabled
        originWhitelist={['*']}
        startInLoadingState
        renderLoading={() => (
          <View style={styles.loader}>
            <ActivityIndicator size="large" color="#16A34A" />
          </View>
        )}
        style={styles.webview}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  webview: { flex: 1 },
  loader: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
});
