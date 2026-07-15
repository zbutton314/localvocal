import { 
    type Organization, 
    type InsertOrganization,
    type Ensemble,
    type InsertEnsemble,
    type OrganizationWithEnsembles
  } from "@shared/schema";
  import { randomUUID } from "crypto";
  import { promises as fs } from "fs";
  import path from "path";
  
  export interface IStorage {
    // Organizations
    getOrganizations(): Promise<Organization[]>;
    getOrganization(id: string): Promise<OrganizationWithEnsembles | undefined>;
    createOrganization(organization: InsertOrganization): Promise<Organization>;
    updateOrganization(id: string, organization: Partial<InsertOrganization>): Promise<Organization>;
    deleteOrganization(id: string): Promise<void>;
    
    // Ensembles
    getEnsembles(): Promise<Ensemble[]>;
    getEnsemblesByOrganization(organizationId: string): Promise<Ensemble[]>;
    createEnsemble(ensemble: InsertEnsemble): Promise<Ensemble>;
    updateEnsemble(id: string, ensemble: Partial<InsertEnsemble>): Promise<Ensemble>;
    deleteEnsemble(id: string): Promise<void>;
  }
  
  class JsonStorage implements IStorage {
    private dataDir = path.join(process.cwd(), 'data');
    private organizationsFile = path.join(this.dataDir, 'organizations.json');
    private ensemblesFile = path.join(this.dataDir, 'ensembles.json');
  
    constructor() {
      this.ensureDataDirectory();
    }
  
    private async ensureDataDirectory() {
      try {
        await fs.mkdir(this.dataDir, { recursive: true });
      } catch (error) {
        console.error('Error creating data directory:', error);
        throw new Error(`Failed to create data directory: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }
  
    private async readJsonFile<T>(filePath: string, defaultValue: T[] = []): Promise<T[]> {
      try {
        const data = await fs.readFile(filePath, 'utf-8');
        if (!data.trim()) {
          return defaultValue;
        }
        return JSON.parse(data);
      } catch (error) {
        if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
          // File doesn't exist, return default
          return defaultValue;
        }
        console.error(`Error reading file ${filePath}:`, error);
        throw new Error(`Failed to read data file: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }
  
    private async writeJsonFile<T>(filePath: string, data: T[]): Promise<void> {
      try {
        await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
      } catch (error) {
        console.error(`Error writing file ${filePath}:`, error);
        throw new Error(`Failed to write data file: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }
  
    async getOrganizations(): Promise<Organization[]> {
      return this.readJsonFile<Organization>(this.organizationsFile);
    }
  
    async getOrganization(id: string): Promise<OrganizationWithEnsembles | undefined> {
      if (!id || typeof id !== 'string') {
        throw new Error('Invalid organization ID provided');
      }

      const organizations = await this.readJsonFile<Organization>(this.organizationsFile);
      const organization = organizations.find(org => org.id === id);
      if (!organization) return undefined;
  
      const ensembles = await this.getEnsemblesByOrganization(id);
      return {
        ...organization,
        ensembles
      };
    }

    async getOrganizationBySlug(urlSlug: string): Promise<OrganizationWithEnsembles | undefined> {
      if (!urlSlug || typeof urlSlug !== 'string') {
        throw new Error('Invalid organization urlSlug provided');
      }

      const organizations = await this.readJsonFile<Organization>(this.organizationsFile);
      const organization = organizations.find(org => org.urlSlug === urlSlug);
      if (!organization) return undefined;
  
      const ensembles = await this.getEnsemblesByOrganization(organization.id);
      return {
        ...organization,
        ensembles
      };
    }
  
    async createOrganization(insertOrganization: InsertOrganization): Promise<Organization> {
      // Validate required fields
      if (!insertOrganization.name?.trim()) {
        throw new Error('Organization name is required');
      }

      const organizations = await this.readJsonFile<Organization>(this.organizationsFile);
      const id = randomUUID();
      const organization: Organization = { 
        ...insertOrganization, 
        id,
        shortName: insertOrganization.shortName || null,
        urlSlug: insertOrganization.urlSlug || null,
        website: insertOrganization.website || null,
        socialMedia: insertOrganization.socialMedia || null,
        email: insertOrganization.email || null,
        religiousAffiliation: insertOrganization.religiousAffiliation || null,
        missionStatement: insertOrganization.missionStatement || null,

      };
      
      organizations.push(organization);
      await this.writeJsonFile(this.organizationsFile, organizations);
      
      return organization;
    }

    async updateOrganization(id: string, updates: Partial<InsertOrganization>): Promise<Organization> {
      if (!id || typeof id !== 'string') {
        throw new Error('Invalid organization ID provided');
      }
      if (updates.name !== undefined && !updates.name.trim()) {
        throw new Error('Organization name is required');
      }

      const organizations = await this.readJsonFile<Organization>(this.organizationsFile);
      const index = organizations.findIndex(org => org.id === id);
      if (index === -1) {
        throw new Error('Organization not found');
      }

      const existing = organizations[index];
      const organization: Organization = {
        ...existing,
        name: updates.name !== undefined ? updates.name : existing.name,
        shortName: updates.shortName !== undefined ? (updates.shortName || null) : existing.shortName,
        urlSlug: updates.urlSlug !== undefined ? (updates.urlSlug || null) : existing.urlSlug,
        website: updates.website !== undefined ? (updates.website || null) : existing.website,
        socialMedia: updates.socialMedia !== undefined ? (updates.socialMedia || null) : existing.socialMedia,
        email: updates.email !== undefined ? (updates.email || null) : existing.email,
        religiousAffiliation: updates.religiousAffiliation !== undefined ? (updates.religiousAffiliation || null) : existing.religiousAffiliation,
        missionStatement: updates.missionStatement !== undefined ? (updates.missionStatement || null) : existing.missionStatement,
      };

      organizations[index] = organization;
      await this.writeJsonFile(this.organizationsFile, organizations);

      // Keep denormalized organizationName on ensembles in sync when the org name changes
      if (updates.name !== undefined && updates.name !== existing.name) {
        const ensembles = await this.readJsonFile<Ensemble>(this.ensemblesFile);
        let changed = false;
        for (const ensemble of ensembles) {
          if (ensemble.organizationId === id) {
            ensemble.organizationName = updates.name;
            changed = true;
          }
        }
        if (changed) {
          await this.writeJsonFile(this.ensemblesFile, ensembles);
        }
      }

      return organization;
    }

    async deleteOrganization(id: string): Promise<void> {
      if (!id || typeof id !== 'string') {
        throw new Error('Invalid organization ID provided');
      }

      const organizations = await this.readJsonFile<Organization>(this.organizationsFile);
      const index = organizations.findIndex(org => org.id === id);
      if (index === -1) {
        throw new Error('Organization not found');
      }

      // Remove related ensembles first so none are orphaned
      const ensembles = await this.readJsonFile<Ensemble>(this.ensemblesFile);
      const remainingEnsembles = ensembles.filter(ensemble => ensemble.organizationId !== id);
      if (remainingEnsembles.length !== ensembles.length) {
        await this.writeJsonFile(this.ensemblesFile, remainingEnsembles);
      }

      organizations.splice(index, 1);
      await this.writeJsonFile(this.organizationsFile, organizations);
    }
  
    async getEnsembles(): Promise<Ensemble[]> {
      return this.readJsonFile<Ensemble>(this.ensemblesFile);
    }
  
    async getEnsemblesByOrganization(organizationId: string): Promise<Ensemble[]> {
      if (!organizationId || typeof organizationId !== 'string') {
        throw new Error('Invalid organization ID provided');
      }

      const ensembles = await this.readJsonFile<Ensemble>(this.ensemblesFile);
      return ensembles.filter(ensemble => ensemble.organizationId === organizationId);
    }
  
    async createEnsemble(insertEnsemble: InsertEnsemble): Promise<Ensemble> {
      // Validate required fields
      if (!insertEnsemble.name?.trim()) {
        throw new Error('Ensemble name is required');
      }
      if (!insertEnsemble.organizationId?.trim()) {
        throw new Error('Organization ID is required');
      }

      // Verify organization exists
      const organizations = await this.getOrganizations();
      const organizationExists = organizations.some(org => org.id === insertEnsemble.organizationId);
      if (!organizationExists) {
        throw new Error('Organization not found');
      }

      const ensembles = await this.readJsonFile<Ensemble>(this.ensemblesFile);
      const id = randomUUID();
      const ensemble: Ensemble = { 
        ...insertEnsemble, 
        id,
        shortName: insertEnsemble.shortName || null,
        organizationName: insertEnsemble.organizationName || null,
        website: insertEnsemble.website || null,
        director: insertEnsemble.director || null,
        ageGroup: insertEnsemble.ageGroup || null,
        voiceType: insertEnsemble.voiceType || null,
        ensembleType: insertEnsemble.ensembleType || null,
        location: insertEnsemble.location || null,
        auditioned: insertEnsemble.auditioned || null,
        payLevel: insertEnsemble.payLevel || null,
        ageRestrictions: insertEnsemble.ageRestrictions || null,
        otherRestrictions: insertEnsemble.otherRestrictions || null,
        season: insertEnsemble.season || null,
        rehearsalDetails: insertEnsemble.rehearsalDetails || null,
        description: insertEnsemble.description || null
      };
      
      ensembles.push(ensemble);
      await this.writeJsonFile(this.ensemblesFile, ensembles);
      
      return ensemble;
    }

    async updateEnsemble(id: string, updates: Partial<InsertEnsemble>): Promise<Ensemble> {
      if (!id || typeof id !== 'string') {
        throw new Error('Invalid ensemble ID provided');
      }
      if (updates.name !== undefined && !updates.name.trim()) {
        throw new Error('Ensemble name is required');
      }

      const ensembles = await this.readJsonFile<Ensemble>(this.ensemblesFile);
      const index = ensembles.findIndex(ensemble => ensemble.id === id);
      if (index === -1) {
        throw new Error('Ensemble not found');
      }

      const existing = ensembles[index];

      if (updates.organizationId !== undefined) {
        if (!updates.organizationId.trim()) {
          throw new Error('Organization ID is required');
        }
        const organizations = await this.getOrganizations();
        const organizationExists = organizations.some(org => org.id === updates.organizationId);
        if (!organizationExists) {
          throw new Error('Organization not found');
        }
      }

      const ensemble: Ensemble = {
        ...existing,
        name: updates.name !== undefined ? updates.name : existing.name,
        shortName: updates.shortName !== undefined ? (updates.shortName || null) : existing.shortName,
        organizationId: updates.organizationId !== undefined ? updates.organizationId : existing.organizationId,
        organizationName: updates.organizationName !== undefined ? (updates.organizationName || null) : existing.organizationName,
        website: updates.website !== undefined ? (updates.website || null) : existing.website,
        director: updates.director !== undefined ? (updates.director || null) : existing.director,
        ageGroup: updates.ageGroup !== undefined ? (updates.ageGroup || null) : existing.ageGroup,
        voiceType: updates.voiceType !== undefined ? (updates.voiceType || null) : existing.voiceType,
        ensembleType: updates.ensembleType !== undefined ? (updates.ensembleType || null) : existing.ensembleType,
        location: updates.location !== undefined ? (updates.location || null) : existing.location,
        auditioned: updates.auditioned !== undefined ? (updates.auditioned || null) : existing.auditioned,
        payLevel: updates.payLevel !== undefined ? (updates.payLevel || null) : existing.payLevel,
        ageRestrictions: updates.ageRestrictions !== undefined ? (updates.ageRestrictions || null) : existing.ageRestrictions,
        otherRestrictions: updates.otherRestrictions !== undefined ? (updates.otherRestrictions || null) : existing.otherRestrictions,
        season: updates.season !== undefined ? (updates.season || null) : existing.season,
        rehearsalDetails: updates.rehearsalDetails !== undefined ? (updates.rehearsalDetails || null) : existing.rehearsalDetails,
        description: updates.description !== undefined ? (updates.description || null) : existing.description,
      };

      ensembles[index] = ensemble;
      await this.writeJsonFile(this.ensemblesFile, ensembles);

      return ensemble;
    }

    async deleteEnsemble(id: string): Promise<void> {
      if (!id || typeof id !== 'string') {
        throw new Error('Invalid ensemble ID provided');
      }

      const ensembles = await this.readJsonFile<Ensemble>(this.ensemblesFile);
      const index = ensembles.findIndex(ensemble => ensemble.id === id);
      if (index === -1) {
        throw new Error('Ensemble not found');
      }

      ensembles.splice(index, 1);
      await this.writeJsonFile(this.ensemblesFile, ensembles);
    }
  }
  
  export const storage = new JsonStorage();