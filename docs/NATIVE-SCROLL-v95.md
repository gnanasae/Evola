# Home and flower-gallery scrolling

Home activity buttons and the dedicated flower gallery now permit native vertical panning and pinch zoom. The old `touch-action:none` rules blocked browser scrolling, and Home depended on manual pointer scrolling.

Home uses a dedicated delayed Touch Events sensor on modern mobile browsers. Immediate movement cancels the hold without preventing the browser's native scrolling or momentum. A quick tap keeps its normal click. After a hold opens actions, moving takes ownership for dragging; touchend prevents an accidental completion click. Pointer cancellation does not terminate an active Touch Events drag. Mouse/pen and legacy pointer fallback behavior remains. Page swipes yield while a menu/drag is active.

Checks passed:
- Native-touch event integration: scroll not prevented, hold timer cancelled, quick tap retained, held drag reorders, pointer cancellation tolerated, touch cancellation cleans up, no completion after scrolling/dragging.
- Full domain, backup, botanical, category swipe and drag regression, including 230 drag geometry cases; production build.
- Browser at 390×440: Home list scrollTop changed from 0 to 116; flower page scrollY changed to 440; selected model unchanged. Both affected controls computed `pan-y pinch-zoom`.

Browser scrolling and simulated event tests are not physical iPhone/Samsung touch certification.
