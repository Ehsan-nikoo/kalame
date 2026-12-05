package com.kalameh.game;

import android.speech.tts.TextToSpeech;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

// خواندن اسم کلمه‌ها برای بچه‌ها با صدای فارسی خود گوشی (موتور «متن به گفتار» اندروید).
// اگر گوشی صدای فارسی نداشته باشد، ok=false برمی‌گردد و بازی دکمه‌ی صدا را نشان نمی‌دهد.
@CapacitorPlugin(name = "Speak")
public class SpeakPlugin extends Plugin {
    private static final Locale FA = new Locale("fa", "IR");
    private TextToSpeech tts;
    private Boolean ready = null; // null = هنوز آماده نشده
    private final List<PluginCall> waiting = new ArrayList<>();

    @Override
    public void load() {
        tts = new TextToSpeech(getContext(), (status) -> {
            boolean ok = false;
            if (status == TextToSpeech.SUCCESS) {
                int r = tts.setLanguage(FA);
                ok = r != TextToSpeech.LANG_MISSING_DATA && r != TextToSpeech.LANG_NOT_SUPPORTED;
                if (ok) tts.setSpeechRate(0.85f);
            }
            synchronized (waiting) {
                ready = ok;
                for (PluginCall c : waiting) answer(c);
                waiting.clear();
            }
        });
    }

    private void answer(PluginCall call) {
        JSObject ret = new JSObject();
        ret.put("ok", Boolean.TRUE.equals(ready));
        call.resolve(ret);
    }

    @PluginMethod
    public void status(PluginCall call) {
        synchronized (waiting) {
            if (ready == null) { waiting.add(call); return; }
        }
        answer(call);
    }

    @PluginMethod
    public void say(PluginCall call) {
        String text = call.getString("text", "");
        if (!Boolean.TRUE.equals(ready) || text.isEmpty()) { call.reject("no voice"); return; }
        tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "kw");
        call.resolve();
    }

    @PluginMethod
    public void stop(PluginCall call) {
        if (tts != null) tts.stop();
        call.resolve();
    }

    @Override
    protected void handleOnDestroy() {
        if (tts != null) tts.shutdown();
    }
}
