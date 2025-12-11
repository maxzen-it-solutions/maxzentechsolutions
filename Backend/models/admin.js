// ⭐ GET ALL APPROVED EMPLOYERS
router.get("/employers", adminOnly, async (req, res) => {
  try {
    const employers = await User.find({ role: "employer" });

    return res.json({
      success: true,
      employers,
    });
  } catch (err) {
    console.error(err);
    return res.json({ success: false, message: "Error fetching employers" });
  }
});
