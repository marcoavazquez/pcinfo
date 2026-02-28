#pragma once
#include "array_to_pixels.h"

uint8_t all_numbers[10][10] = {
  { 30, 63, 51, 51, 51, 51, 51, 51, 63, 30 }, // 0
  { 12, 28, 28, 12, 12, 12, 12, 12, 30, 30 }, // 1
  { 30, 63,  3,  3, 31, 62, 48, 48, 63, 30 }, // 2
  { 30, 63,  3,  3, 31, 31,  3,  3, 63, 30 }, // 3
  { 51, 51, 51, 51, 63, 31,  3,  3,  3,  3 }, // 4
  { 30, 63, 48, 48, 62, 31,  3,  3, 63, 30 }, // 5
  { 30, 63, 48, 48, 62, 63, 51, 51, 63, 30 }, // 6
  { 62, 63,  3,  3,  3,  3,  3,  3,  3,  3 }, // 7
  { 30, 63, 51, 51, 31, 62, 51, 51, 63, 30 }, // 8
  { 30, 63, 51, 51, 63, 31,  3,  3, 63, 30 } // 9
};

void print_number(uint8_t x, uint8_t y, uint8_t number) {

  uint8_t* number_arr = all_numbers[number];
  print_array(x, y, number_arr, 10, 8);
}

/**
  x: position pixel x
  y: position pixel y
  number: number to print
  number_size: number of max digits, to add spaces or zeros, ex: 3 for 234
  pre_zero: add, or not, zeros before the number, ex: 001 or 1 (without zeros but
  with 2 spaces)
*/
void oled_write_number(uint8_t x, uint8_t y, uint8_t number, uint8_t number_size, bool pre_zero) {
  uint8_t init_x = x;
  if (number < 10) {
    for (uint8_t i = 0; i < number_size - 1; i++) {
      if (pre_zero) {
        print_number(init_x, y, 0);
      }
      init_x += 8;
    }
    print_number(init_x, y, number);
  } else if (number >= 10 && number < 100) {
    for (uint8_t i = 0; i < number_size - 2; i++) {
      if (pre_zero) {
        print_number(init_x, y, 0);
      }
      init_x += 8;
    }
    print_number(init_x, y, number / 10);
    print_number(init_x + 8, y, number % 10);
  } else {
    for (uint8_t i = 0; i < number_size - 3; i++) {
      if (pre_zero) {
        print_number(init_x, y, 0);
      }
      init_x += 8;
    }
    print_number(x, y, number / 100);
    print_number(x + 8, y, number % 100 / 10);
    print_number(x + 16, y, number % 10);
  }
}