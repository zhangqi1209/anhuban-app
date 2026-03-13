// 通知服务 - 支持短信、邮件、微信通知

const nodemailer = require('nodemailer');

// 创建邮件发送器
const createTransporter = () => {
  return nodemailer.createTransporter({
    host: process.env.SMTP_HOST || 'smtp.qq.com',
    port: process.env.SMTP_PORT || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
};

// 发送邮件通知
const sendEmail = async (to, subject, html) => {
  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: process.env.SMTP_USER,
      to,
      subject,
      html
    });
    console.log('邮件发送成功:', to);
    return { success: true };
  } catch (error) {
    console.error('邮件发送失败:', error);
    return { success: false, error: error.message };
  }
};

// 发送报平安通知
const sendSafetyCheckIn = async (guardianEmail, userName, checkInTime, location) => {
  const subject = `${userName} 已报平安 - 安护伴`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #4CAF50;">✅ 报平安通知</h2>
      <p><strong>${userName}</strong> 刚刚通过安护伴APP报平安</p>
      <div style="background: #f5f5f5; padding: 15px; border-radius: 8px; margin: 20px 0;">
        <p><strong>时间：</strong>${checkInTime}</p>
        ${location ? `<p><strong>位置：</strong>${location}</p>` : ''}
        <p><strong>状态：</strong><span style="color: #4CAF50;">安全</span></p>
      </div>
      <p style="color: #666; font-size: 12px;">此消息由安护伴自动发送</p>
    </div>
  `;
  
  return await sendEmail(guardianEmail, subject, html);
};

// 发送紧急求助通知
const sendEmergencyAlert = async (guardianEmail, userName, location, timestamp) => {
  const subject = `🚨 紧急求助 - ${userName} 需要您的帮助！`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 3px solid #f44336;">
      <h2 style="color: #f44336;">🚨 紧急求助</h2>
      <p><strong>${userName}</strong> 触发了紧急求助！</p>
      <div style="background: #ffebee; padding: 15px; border-radius: 8px; margin: 20px 0;">
        <p><strong>时间：</strong>${timestamp}</p>
        ${location ? `<p><strong>位置：</strong>${location}</p>` : ''}
        <p><strong>状态：</strong><span style="color: #f44336;">需要立即关注</span></p>
      </div>
      <div style="margin-top: 20px;">
        <a href="tel:120" style="display: inline-block; background: #f44336; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; margin-right: 10px;">拨打120</a>
        <a href="tel:110" style="display: inline-block; background: #ff9800; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">拨打110</a>
      </div>
    </div>
  `;
  
  return await sendEmail(guardianEmail, subject, html);
};

// 发送异常预警通知
const sendAbnormalAlert = async (guardianEmail, userName, alertType, details) => {
  const subject = `⚠️ 异常预警 - ${userName} ${alertType}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #ff9800;">⚠️ 异常预警</h2>
      <p>系统检测到 <strong>${userName}</strong> 的异常情况</p>
      <div style="background: #fff3e0; padding: 15px; border-radius: 8px; margin: 20px 0;">
        <p><strong>预警类型：</strong>${alertType}</p>
        <p><strong>详细信息：</strong>${details}</p>
        <p><strong>时间：</strong>${new Date().toLocaleString()}</p>
      </div>
      <p style="color: #666;">建议及时联系确认情况</p>
    </div>
  `;
  
  return await sendEmail(guardianEmail, subject, html);
};

module.exports = {
  sendEmail,
  sendSafetyCheckIn,
  sendEmergencyAlert,
  sendAbnormalAlert
};
