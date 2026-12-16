/*
 * [코드온 진로 체험관] PC 2. 임베디드 & IoT 개발자
 * 아두이노 우노 R3 실물 연동 펌웨어 (9600 baud)
 *
 * [실물 핀 연결]
 * - D11 (~PWM) : RGB/스마트 LED 모듈 (+) [노란색] / 상단 GND -> LED (-) [회색]
 * - D9  (~PWM) : 릴레이 / DC 쿨링 팬 (+) [파란색] / 하단 2번째 GND -> (-) [검정색]
 * - A0  (TEMP) : 온도 센서 모듈 DATA [초록색] / 5V -> VCC [빨간색] / 하단 1번째 GND -> GND [회색]
 *
 * [웹 대시보드 시리얼 프로토콜]
 * - LED:0 ~ LED:255  -> D11 PWM 밝기 제어
 * - FAN:0 ~ FAN:3    -> D9 팬/릴레이 속도 제어 (0:정지, 1:약풍, 2:중풍, 3:강풍)
 */

const int PIN_LED = 11;
const int PIN_FAN = 9;
const int PIN_TEMP = A0;

String inputBuffer = "";

void setup() {
  Serial.begin(9600);
  pinMode(PIN_LED, OUTPUT);
  pinMode(PIN_FAN, OUTPUT);
  pinMode(PIN_TEMP, INPUT);

  analogWrite(PIN_LED, 0);
  analogWrite(PIN_FAN, 0);

  Serial.println("ARDUINO_UNO_READY:9600");
}

void handleCommand(String cmd) {
  cmd.trim();
  if (cmd.length() == 0) return;

  if (cmd.startsWith("LED:")) {
    int pwm = cmd.substring(4).toInt();
    pwm = constrain(pwm, 0, 255);
    analogWrite(PIN_LED, pwm);
    Serial.print("ACK_LED:");
    Serial.println(pwm);
  }
  else if (cmd.startsWith("FAN:")) {
    int level = cmd.substring(4).toInt();
    int pwm = 0;
    if (level == 1) pwm = 90;
    else if (level == 2) pwm = 180;
    else if (level >= 3) pwm = 255;

    // 릴레이 모듈 사용 시 level > 0 이면 HIGH(255), 0 이면 LOW(0)로 동작
    analogWrite(PIN_FAN, pwm);
    Serial.print("ACK_FAN:");
    Serial.println(pwm);
  }
}

void loop() {
  while (Serial.available() > 0) {
    char c = (char)Serial.read();
    if (c == '\n') {
      handleCommand(inputBuffer);
      inputBuffer = "";
    } else if (c != '\r') {
      inputBuffer += c;
    }
  }
}
