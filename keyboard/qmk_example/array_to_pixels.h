#pragma once

void print_array(uint8_t x, uint8_t y, uint8_t *arr, uint8_t array_length, uint8_t character_size) {
  for (uint8_t i = 0; i < array_length; i++) {
    uint8_t line = arr[i];
    for (int bit = 0; bit < character_size; bit++) {
      bool pixel = (line >> bit) & 1;
      oled_write_pixel(x + 8 - bit, y + i, pixel);
    }
  }
}