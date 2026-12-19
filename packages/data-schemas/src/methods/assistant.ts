import type { QueryFilter, Model } from 'mongoose';
import type { IAssistant } from '~/types';

export function createAssistantMethods(mongoose: typeof import('mongoose')) {
  /**
   * Update an assistant with new data without overwriting existing properties,
   * or create a new assistant if it doesn't exist.
   */
  async function updateAssistantDoc(
    searchParams: QueryFilter<IAssistant>,
    updateData: Partial<IAssistant>,
  ): Promise<IAssistant | null> {
    const Assistant = mongoose.models.Assistant as Model<IAssistant>;
    const options = { new: true, upsert: true };
    return await Assistant.findOneAndUpdate(searchParams, updateData, options).lean<IAssistant>();
  }

  /**
   * Retrieves an assistant document based on the provided search params.
   */
  async function getAssistant(searchParams: QueryFilter<IAssistant>): Promise<IAssistant | null> {
    const Assistant = mongoose.models.Assistant as Model<IAssistant>;
    return await Assistant.findOne(searchParams).lean<IAssistant>();
  }

  /**
   * Retrieves all assistants that match the given search parameters.
   */
  async function getAssistants(
    searchParams: QueryFilter<IAssistant>,
    select: string | Record<string, number> | null = null,
  ): Promise<IAssistant[]> {
    const Assistant = mongoose.models.Assistant as Model<IAssistant>;
    const query = Assistant.find(searchParams);

    return await (select ? query.select(select) : query).lean<IAssistant[]>();
  }

  /**
   * Deletes an assistant based on the provided search params.
   */
  async function deleteAssistant(searchParams: QueryFilter<IAssistant>) {
    const Assistant = mongoose.models.Assistant as Model<IAssistant>;
    return await Assistant.findOneAndDelete(searchParams);
  }

  /**
   * Deletes all assistants matching the given search parameters.
   */
  async function deleteAssistants(searchParams: QueryFilter<IAssistant>): Promise<number> {
    const Assistant = mongoose.models.Assistant as Model<IAssistant>;
    const result = await Assistant.deleteMany(searchParams);
    return result.deletedCount;
  }

  return {
    updateAssistantDoc,
    deleteAssistant,
    deleteAssistants,
    getAssistants,
    getAssistant,
  };
}

export type AssistantMethods = ReturnType<typeof createAssistantMethods>;
