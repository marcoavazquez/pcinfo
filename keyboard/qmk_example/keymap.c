 #include "pcinfov2.h"

void raw_hid_receive(uint8_t *data, uint8_t length) {
    if (!is_receiving) {
        oled_clear();
    }
    is_receiving = true;
    render_pc_info(data);
}