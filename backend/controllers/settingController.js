const Setting = require('../models/Setting');

// @desc    Get website settings
// @route   GET /api/settings
// @access  Public
const getSettings = async (req, res, next) => {
  try {
    let settings = await Setting.findOne();
    if (!settings) {
      settings = await Setting.create({
        companyName: 'Kallingal Rental Cars',
        companyTagline: 'Reliable cars. Flexible rentals. Easy booking.',
        phone: '+91 98765 43210',
        email: 'contact@kallingalrentalcars.com',
        address: 'Kallingal Tower, Highway Junction, Calicut, Kerala, India',
        currencySymbol: '₹',
        rentalTerms: 'Valid driver license and government ID required. Security deposit refundable upon car return.',
        taxPercentage: 5,
      });
    }

    res.json({
      success: true,
      settings,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update website settings (Admin)
// @route   PUT /api/settings
// @access  Private/Admin
const updateSettings = async (req, res, next) => {
  try {
    let settings = await Setting.findOne();
    if (!settings) {
      settings = new Setting();
    }

    const {
      companyName,
      companyTagline,
      phone,
      email,
      address,
      currencySymbol,
      rentalTerms,
      taxPercentage,
    } = req.body;

    if (companyName) settings.companyName = companyName;
    if (companyTagline) settings.companyTagline = companyTagline;
    if (phone) settings.phone = phone;
    if (email) settings.email = email;
    if (address) settings.address = address;
    if (currencySymbol) settings.currencySymbol = currencySymbol;
    if (rentalTerms) settings.rentalTerms = rentalTerms;
    if (taxPercentage !== undefined) settings.taxPercentage = Number(taxPercentage);

    const updatedSettings = await settings.save();

    res.json({
      success: true,
      message: 'Settings updated successfully',
      settings: updatedSettings,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSettings,
  updateSettings,
};
