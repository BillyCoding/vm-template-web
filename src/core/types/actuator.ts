export interface ActuatorInfo {
  build: {
    version: string;
    artifact: string;
    name: string;
    project: {
      organization: {
        name: string;
        url: string;
      };
      description: string;
    };
    group: string;
    time: Date;
  };
}
