# PC INFO

This shows load, temperature and power from CPU, GPU and RAM

We must download and execute __[Libre Hardware Monitor](https://github.com/LibreHardwareMonitor/LibreHardwareMonitor)__ and start the web server: `Options > Remote Web Server > Run`

## Console

```
# Display on console
node console/console.js

```
```
# Display with big numbers
node console/consoleBig.js
```

## Keyboard
We must install dependencies
```
npm install
```

```
# Send data to the keyboard
node keyboard/keyboard.js
```

### QMK
Add in `rules.mk`
```c
// rules.mk
RAW_ENABLE = yes
```
Add in `keymaps/your-variant/keymap.c`
```c
// keymap.c
/**
data [
 *  CPU_lOAD_INTEGER,
 *  CPU_TEMP_INTEGER,
 *  CPU_POWER_INTEGER,
 *  GPU_lOAD_INTEGER,
 *  GPU_TEMP_INTEGER,
 *  GPU_POWER_INTEGER,
 *  GPU_VRAM_INTEGER
 *  RAM_INTEGER
 * ]
*/
void raw_hid_receive(uint8_t *data, uint8_t length) {
    if (!is_receiving) {
        oled_clear();
    }
    is_receiving = true;
    render_pc_info(data);
}
```
There is a full example in `keyboard/qmk_example`

## Web
```
# start the web server to show a custom web page
node web/server.js
```
and go to __http://localhost:8086__