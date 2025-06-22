import React from "react";

const ApplicationTypeSection: React.FC = () => {
  return (
    <div>
      <label>Type of Application</label>
      <input type="radio" id="uta" name="type" value="UTA" />
      <label htmlFor="uta">UTA</label>
      <input type="radio" id="gta" name="type" value="GTA" />
      <label htmlFor="gta">GTA</label>
    </div>
  );
};

export default ApplicationTypeSection;
