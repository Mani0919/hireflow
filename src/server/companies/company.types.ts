export type CreateCompanyInput = {
  name: string;
  description: string;
  sector: string;
  location: string;
  createdById: number;
};

export type UpdateCompanyInput = Partial<
  Omit<CreateCompanyInput, "createdById">
>;
