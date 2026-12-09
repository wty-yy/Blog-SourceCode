---
title: Arduino Learning Notes
hide: true
lang: en
math: true
abbrlink: 55771-en
date: 2025-01-02 10:00:52
index_img:
banner_img:
category:
 - Robotics
tags:
---

The Arduino board I am using is the [Arduino Mega 2560](https://docs.arduino.cc/hardware/mega-2560/). This post follows the [official built-in examples](https://docs.arduino.cc/built-in-examples/) to cover the fundamentals, using VSCode + the Arduino Community Edition extension + Arduino IDE v1.8.19 (the extension is incompatible with v2.x).

## Environment Setup
Install [VSCode](https://code.visualstudio.com/download), the [Arduino Community Edition extension](https://marketplace.visualstudio.com/items?itemName=vscode-arduino.vscode-arduino-community), and the [Arduino IDE](https://www.arduino.cc/en/software/) (scroll down to find version 1.8.19).

After installation, open the Arduino IDE first and click the second button in the top-left corner (`Upload`) to verify that flashing works. If you encounter `can't open device "/dev/**": Permission denied`, run `sudo usermod -a -G dialout $USER`, log out and back in, and test uploading again.

In VSCode, open Settings, search for `arduino path`, and fill in the Arduino installation path. Open your workspace (ideally the default path `~/Arduino` on Linux or `C:/user/<usr_name>/Arduino` on Windows), press `ctrl+shift+p`, type `arduino initialize`, and press Enter to create an empty project. Select your board type, then click `Serial Port` in the bottom-right corner to choose the corresponding USB port, as shown below:
![VSCode port configuration and upload](/figures/robotics/arduino/VSCode配置烧录.png)

## Built-in Examples
Detailed explanations for the official examples are available at [Arduino - Built-in Examples](https://docs.arduino.cc/built-in-examples/), where each example includes circuit schematics and diagrams.

Press `ctrl+shift+p`, type `arduino example`, and press Enter to pick an example from the popup window—this opens a new window. If it opens inside the default directory, `generated_examples/<ex_name>` will be created under it. You can then press `ctrl+shift+p`, type `arduino select sketch`, and press Enter to switch between examples and run different sketches within a single workspace.
### Basics
#### AnalogReadSerial
Reads the analog voltage on pin `A0` via the serial port (USB) as a 10-bit reading (`0`–`1023`, mapped across `1024` levels), using a potentiometer (similar to a variable resistor) to adjust the voltage:
```ino
// Initialize board settings such as GPIO modes (PWM, INPUT, OUTPUT); runs once
void setup() {
  // Set serial baud rate to 9600 bps (one of the standard rates; default)
  Serial.begin(9600);
}

// Infinite loop that runs repeatedly
void loop() {
  // Read the converted analog sensor value
  int sensor_value = analogRead(A0);
  Serial.print(">sensor_value:");  // Output format required by the Serial Plotter extension
  Serial.println(sensor_value);
  float voltage = sensor_value * (5.0 / 1024.0);  // Convert to actual voltage
  Serial.print(">voltage:");  // Output format required by the Serial Plotter extension
  Serial.println(voltage);
  delay(1);        // delay in between reads for stability
}
```
Installing the [Serial Plotter extension](https://marketplace.visualstudio.com/items?itemName=badlogicgames.serial-plotter) in VSCode lets you plot real-time port data. Press `ctrl+shift+p`, type `serial plotter`, and press Enter; in the new pane, select the matching port and a baud rate of `9600`, then click `Start` to view the waveform:
![Logic voltage reading in Serial Plotter](/figures/robotics/arduino/serial_plotter.png)
**Note**: Before every upload, click `Stop` in Serial Plotter to pause reading from the port; otherwise, the port remains busy and flashing will fail.
#### Blink
On the Mega 2560 documentation page, you can find [Pinout.pdf](https://docs.arduino.cc/resources/pinouts/A000067-full-pinout.pdf), which documents the function and numbering of every pin. To use a pin in code, you can reference its predefined macro name directly:
```ino
void setup() {
  // Configure LED_BUILTIN GPIO as OUTPUT
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  // Write digital signal: HIGH for high voltage, LOW for low voltage
  digitalWrite(LED_BUILTIN, HIGH);   // turn the LED on (HIGH is the voltage level)
  delay(1000);                       // wait for a second
  digitalWrite(LED_BUILTIN, LOW);    // turn the LED off by making the voltage LOW
  delay(1000);                       // wait for a second
}
```

#### DigitalReadSerial
Reads a digital signal (`0` or `1`). Here a push-button switch is pressed manually to simulate high and low levels. Any resistor of 1 kΩ or higher works for the circuit diagram (see the [online resistor color code calculator](https://www.digikey.sg/zh/resources/conversion-calculators/conversion-calculator-resistor-color-code)), as long as a direct short between positive and negative terminals is avoided:
```ino
// Directly specify pin 2, corresponding to PIN 2
int pushButton = 2;

void setup() {
  Serial.begin(9600);
  // Configure GPIO as INPUT
  pinMode(pushButton, INPUT);
}

void loop() {
  // Read digital signal value (0 or 1)
  int buttonState = digitalRead(pushButton);
  Serial.print(">var1:");
  Serial.println(buttonState);
  delay(1);        // delay in between reads for stability
}
```

#### Fading a LED
Uses PWM (Pulse Width Modulation) to control LED brightness by varying the duty cycle (the fraction of time the signal stays at the high voltage level). For example, with a 5V high level and a 30% duty cycle, the effective output voltage is $5\times 0.3=1.5\text{V}$. Because Arduino does not require manually specifying the PWM frequency, you can simply call `analogWrite` to output a PWM signal with a given duty cycle:
> In [pinout.pdf](https://docs.arduino.cc/resources/pinouts/A000067-full-pinout.pdf), pins marked with a `~` prefix support PWM output—on the MEGA2560, this covers PIN 2~13.
```ino
int led_pin = 9;  // Set PWM output pin
int current_brightness = 0;  // Current duty cycle
int fade_amount = 5;  // Fade step amount

void setup() {
  // PWM works even without calling pinMode; checking the analogWrite source shows it sets the pin to OUTPUT first
  pinMode(led_pin, OUTPUT);
}

void loop() {
  analogWrite(led_pin, current_brightness);  // Set duty cycle
  current_brightness += fade_amount;  // Update duty cycle

  // Duty cycle range: 0~255
  if (current_brightness <= 0 || current_brightness >= 255) {
    fade_amount = -fade_amount;
  }

  delay(30);
}
```

Interestingly, as seen in the source code for `analogWrite(pin, val)`, when `val==0` or `255`, it behaves identically to `digitalWrite(pin, LOW)` and `digitalWrite(pin, HIGH)` respectively, defaulting to digital output. When `val!=0,255`, it uses PWM for analog-like output (meaning an effective voltage level between low and high).

- Digital signal: discrete, typically taking only `0` or `1`, commonly used for binary data transmission.
- Analog signal: continuous (represented here as integers from `0` to `255` via duty cycle), commonly used to emulate physical quantities.

### Custom Experiments
#### Input&PWM Output
A brief summary of the pins and functions used across the four examples above:
|Function|Pin|Notes|
|-|-|-|
|`DigitalRead(pin_id)`|Starts with **D**|Digital input; reads only `0` or `1`, corresponding to 5V high and 0V low|
|`DigitalWrite(pin_id)`|Starts with **D**|Digital output; drives only 5V high or 0V low|
|`AnalogRead(pin_id)`|Starts with **A**|Analog input; linearly converts a 0~5V input voltage into a 10-bit integer (`0`~`1023`)|
|`AnalogWrite(pin_id, val)`|Starts with **D**|Analog output via PWM; linearly maps `val` (`0`~`255`) to an effective 0~5V output|

In addition, by adding a voltage-divider resistor, we can measure Arduino's internal resistance during analog reads (with an observed value around $11.67\times 10^3\Omega$ / optional pull-up around $162\Omega$ depending on configuration). The circuit diagram for measuring the analog output with a voltage divider is shown below:
![Voltage divider circuit](/figures/robotics/arduino/voltage_divider_circuit.png)
Here $R_{in}$ is Arduino's internal resistance and $R_3$ is the external divider resistor; the **highlighted red section** represents the analog input subcircuit. When connecting `A0` directly to pin 2, the analog reading is $1023$, whereas placing a $R_3=10^3\Omega$ resistor in series yields an analog reading of $922$, giving:
$$
\frac{R_{in}}{R_{in}+R_3}=\frac{922}{1023}\Rightarrow R_{in}=\frac{922}{1024-922}\times 10^3\approx 9\times 10^3\Omega
$$

To verify this behavior, we can write a simple sketch that generates a PWM wave and reads it back as an analog input:
```ino
int analog_pin = A0;
int pwm_pin = 2;
int x = 0, y = 0;

void setup() {
  Serial.begin(9600);
  pinMode(analog_pin, INPUT);  // Default pull-up ~9 kOhm
  pinMode(pwm_pin, OUTPUT);
}
void loop() {
  y = sin(x++ / 255.0 * PI * 2) * 128 + 128;  // Generate sine wave signal (0~255)
  if (x > 255) x = 0;
  analogWrite(pwm_pin, y);
  Serial.print(">pwm:");
  Serial.println(y);

  int p1 = analogRead(analog_pin);
  Serial.print(">p1:");
  Serial.println(p1);
  float voltage = p1 * 5.0 / 1024;
  Serial.print(">voltage:");
  Serial.println(voltage);

  delay(10);
}
```
Plotting both `pwm` and `p1` simultaneously produces the waveform below. It clearly shows how PWM emulates varying voltage levels by adjusting the duty cycle—smaller duty cycles (more time at 0V) on the left for lower voltage, and larger duty cycles on the right for higher voltage:
![Analog input PWM waveform](/figures/robotics/arduino/analog_input_pwm.png)

#### Interrupt-Controlled LED
Arduino also supports interrupt signals—for example, using a digital input edge as an interrupt trigger to toggle an LED. The circuit diagram is shown below:
![Interrupt-controlled LED circuit](/figures/robotics/arduino/interrupt_control_led_circuit.png)
```ino
const byte interrupt_pin = 2;  // Interrupt pin
volatile byte state = LOW;    // Variable storing the LED state

void setup() {
  Serial.begin(9600);         // Initialize serial communication
  pinMode(13, OUTPUT);         // Configure LED pin as OUTPUT
  pinMode(interrupt_pin, INPUT_PULLUP);  // Configure interrupt pin as INPUT with internal pull-up enabled
  attachInterrupt(digitalPinToInterrupt(interrupt_pin), blink, CHANGE);  // Call blink() whenever the pin level changes
}

void loop() {
  digitalWrite(13, state);  // Set LED state
  int p2 = digitalRead(interrupt_pin);
  Serial.print(">LED_state:");
  Serial.println(state);
  Serial.print(">interrupt_pin:");
  Serial.println(p2);
}

void blink() {
  state = !state;  // Toggle LED state
}

```
