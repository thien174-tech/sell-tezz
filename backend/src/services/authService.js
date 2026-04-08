const generateToken = require("../utils/generateToken");

const serializeAuthUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  address: user.address,
  avatar: user.avatar,
  role: user.role,
});

const buildAuthResponse = (user, message) => ({
  message,
  user: serializeAuthUser(user),
  token: generateToken({ id: user._id }),
});

module.exports = {
  serializeAuthUser,
  buildAuthResponse,
};
