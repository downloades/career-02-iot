const int LED_PIN = 11;   // PWM LED 핀
const int FAN_PIN = 9;    // PWM 팬/모터 핀
const int TEMP_PIN = A0;  // 아날로그 온도 센서 핀

void setup() {
  Serial.begin(9600);
  pinMode(LED_PIN, OUTPUT);
  pinMode(FAN_PIN, OUTPUT);
}

void loop() {
  // 웹에서 보낸 명령 수신 (예: "LED:255\n", "FAN:3\n")
  if (Serial.available() > 0) {
    String cmd = Serial.readStringUntil('\n');
    cmd.trim();

    if (cmd.startsWith("LED:")) {
      int brightness = cmd.substring(4).toInt(); // 0 ~ 255
      analogWrite(LED_PIN, constrain(brightness, 0, 255));
    } 
    else if (cmd.startsWith("FAN:")) {
      int level = cmd.substring(4).toInt(); // 0 ~ 3단계
      int pwm = map(constrain(level, 0, 3), 0, 3, 0, 255);
      analogWrite(FAN_PIN, pwm);
    }
  }
}