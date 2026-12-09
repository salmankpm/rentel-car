const Admin = require('../models/Admin');
const Setting = require('../models/Setting');

const initAdmin = async () => {
  try {
    const adminUsername = process.env.ADMIN_USERNAME || 'admin';
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin';

    const existingAdmin = await Admin.findOne({ username: adminUsername });
    if (!existingAdmin) {
      await Admin.create({
        username: adminUsername,
        password: adminPassword,
        role: 'admin',
      });
      console.log(`Default admin created: ${adminUsername}`);
    }

    // Also check if default website settings exist
    const existingSettings = await Setting.findOne();
    if (!existingSettings) {
      await Setting.create({
        companyName: 'Kallingal Rental Cars',
        companyTagline: 'Reliable cars. Flexible rentals. Easy booking.',
        phone: '+91 98765 43210',
        email: 'contact@kallingalrentalcars.com',
        address: 'Kallingal Tower, Highway Junction, Calicut, Kerala, India',
        currencySymbol: '₹',
        rentalTerms: 'Valid driver license and government ID required. Security deposit refundable upon car return.',
        taxPercentage: 5,
      });
      console.log('Default settings created');
    }
  } catch (error) {
    console.error('Error in initAdmin:', error.message);
  }
};

module.exports = initAdmin;
