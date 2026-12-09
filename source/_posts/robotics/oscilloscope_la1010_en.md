---
title: LA1010 Logic Analyzer Notes
hide: true
lang: en
math: true
abbrlink: 48556-en
date: 2024-09-04 21:34:54
index_img:
banner_img:
category:
 - Robotics
tags:
---

A logic analyzer captures digital logic signals (high and low states) by sampling at a configured rate. It compares each input against a reference voltage threshold (`Vth`): signals above this threshold are recorded as `1`, and those below it as `0`.

The side pins on the LA1010 correspond to the pinout diagram printed on the front panel. It provides 16 channels in total: the first 3 channels support sampling frequencies up to 100 MHz, while the remaining channels support progressively lower rates.

Usage: [Download the software from the official website](http://www.qdkingst.com/cn/download-vis) (the installer automatically installs the drivers).
- **Wiring**: Connect `GND` to the development board's ground pin, and connect `CH0`–`CH15` to the target signal pins to measure multiple channels.
- **Software configuration**: Set the voltage threshold `Vth`, configure the sample count and sampling rate, and click Start Sampling.

Concrete examples are provided below. All tests were conducted on a TMS320F28069M development board.

## CAN Communication Signals
This test requires an external CAN controller device on the bus. The TI development board must see another active CAN node on the bus to complete a transmission, because sending a CAN frame requires an ACK returned by a receiving controller.

| ![img1](/figures/robotics/oscilloscope_la1010/pin_select.PNG) | ![img2](/figures/robotics/oscilloscope_la1010/can_wiring.jpg) |
|-|-|
|<div align='center'>Select the channels to display in the top-left corner (matching your connected pins)</div>|<div align='center'>Wiring setup</div>|

Once wired, run the code below. Referring to the CAN introduction in [F28069M Development Board Notes - Controller Area Network (CAN) Usage](/posts/10130-en/), this program transmits a CAN frame every 1 s:

```c
#include "DSP28x_Project.h"

void ecan_transmit(void) {
    ECanaRegs.CANTRS.bit.TRS0 = 1;
    while (ECanaRegs.CANTA.bit.TA0 != 1);
    GpioDataRegs.GPBTOGGLE.bit.GPIO34 = 1;  // change LED
}

void main(void) {
    // Initialization
    InitSysCtrl();
    DINT;
    IER = 0x0000;
    IFR = 0x0000;
    InitPieCtrl();
    InitPieVectTable();
    InitECanGpio();
    InitECana();
    // ECana
    // transmit
    ECanaMboxes.MBOX0.MSGID.all = 0x00000001;
    ECanaMboxes.MBOX0.MSGCTRL.bit.DLC = 8;  // data length code
    ECanaMboxes.MBOX0.MDL.all = 0x12345678;
    ECanaMboxes.MBOX0.MDH.all = 0x12345678;
    // configure
    ECanaRegs.CANMD.all = 0x00000000;
    ECanaRegs.CANME.all = 0x00000001;
    // LED
    EALLOW;
    GpioCtrlRegs.GPBDIR.bit.GPIO34 = 1;
    EDIS;

    while(1) {
        ecan_transmit();
        DELAY_US(1e6);  // delay: 1s
    }
}
```

Configure the logic analyzer as shown below. After setting the three parameters on the left, click Start Sampling. Once the waveform is captured, add a CAN analyzer on the right and set it to the matching baud rate (which can be found in your CAN controller settings) to inspect the decoded frames on the right:

| ![img1](/figures/robotics/oscilloscope_la1010/base_configure.png) | ![img2](/figures/robotics/oscilloscope_la1010/can_configure.png) |
|-|-|
|<div align='center'>Configuring the logic analyzer</div>|<div align='center'>Adding the CAN analyzer to decode frames (decoded output appears in the bottom right)</div>|

### GPIO Switching Signals
This is the simplest test. Look up the header pin numbers corresponding to the GPIO outputs in the [development board manual](https://www.ti.com/lit/ug/sprui11b/sprui11b.pdf):
![GPIO-to-pin mapping (partial interface for GPIO 0–5)](/figures/robotics/oscilloscope_la1010/GPIO_pins.png)

Once you have the pin numbers, locate the corresponding header labels on the board and connect the logic analyzer channels to those pins:
![GPIO wiring (you don't actually need this many wires—only the first 6 channels are needed)](/figures/robotics/oscilloscope_la1010/gpio_wiring.jpg)

Based on the `2806xGpioToggle` example project, add the following simple snippet to toggle `GPIO0`–`GPIO3`:
```c
#include "DSP28x_Project.h"

void main(void) {
    InitSysCtrl();

    // Init GPIO
    EALLOW;
    GpioCtrlRegs.GPAMUX1.all = 0x00000000;  // All GPIO
    GpioCtrlRegs.GPAMUX2.all = 0x00000000;  // All GPIO
    GpioCtrlRegs.GPADIR.all = 0x0000000F;   // GPIO 0~3
    GpioCtrlRegs.GPBDIR.bit.GPIO34 = 1;     // GPIO red LED
    EDIS;

    GpioDataRegs.GPASET.all    =0x0000000A;  // Set 1, 3 high
    GpioDataRegs.GPACLEAR.all  =0x00000005;  // Set 0, 2 low (default)
    while(1) {
        GpioDataRegs.GPATOGGLE.bit.GPIO0 = 1;
        GpioDataRegs.GPATOGGLE.bit.GPIO1 = 1;
        GpioDataRegs.GPATOGGLE.bit.GPIO2 = 1;
        GpioDataRegs.GPATOGGLE.bit.GPIO3 = 1;
        GpioDataRegs.GPBTOGGLE.bit.GPIO34 = 1;
        DELAY_US(1e5);  // delay 100ms
    }
} 	
```
Configure the logic analyzer software as shown below and start sampling to view the waveforms. The pulse width closely matches the 100 ms delay we set, and because two different initial levels were configured, channels `0` and `2` share one waveform while channels `1` and `3` share the inverted waveform:
![GPIO waveforms](/figures/robotics/oscilloscope_la1010/gpio_wave.png)
