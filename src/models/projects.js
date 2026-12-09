import db from "./db.js";

const getAllProjects = async () => {
    const query = `
        SELECT project_id, title, project.description, location, date, name AS organization_name
        FROM public.project
            JOIN public.organization
                ON project.organization_id = organization.organization_id
        ;
    `;

    const result = await db.query(query);

    return result.rows;
};

const getProjectsByOrganizationId = async (organizationId) => {
    const query = `
        SELECT
          project_id,
          organization_id,
          title,
          description,
          location,
          date
        FROM project
        WHERE organization_id = $1
        ORDER BY date;
      `;

    const queryParams = [organizationId];
    const result = await db.query(query, queryParams);

    return result.rows;
};

const getUpcomingProjects = async (number_of_projects) => {
    const query = `
        SELECT
            project_id,
            title,
            project.description,
            date,
            location,
            project.organization_id,
            name AS organization_name
        FROM public.project
            JOIN public.organization
                ON project.organization_id = organization.organization_id
        WHERE date >= CURRENT_DATE
        ORDER BY date
        LIMIT $1;
        `;

    const queryParams = [number_of_projects];
    const result = await db.query(query, queryParams);

    return result.rows;
};

const getProjectDetails = async (id) => {
    const query = `
        SELECT
            project_id,
            title,
            project.description,
            date,
            location,
            project.organization_id,
            name AS organization_name
        FROM public.project
            JOIN public.organization
                ON project.organization_id = organization.organization_id
        WHERE project_id = $1;
        `;

    const queryParams = [id];
    const result = await db.query(query, queryParams);

    return result.rows[0];
};

const createProject = async (title, description, location, date, organizationId) => {
    const query = `
      INSERT INTO project (title, description, location, date, organization_id)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING project_id;
    `;

    const queryParams = [title, description, location, date, organizationId];
    const result = await db.query(query, queryParams);

    if (result.rows.length === 0) {
        throw new Error('Failed to create project');
    }

    if (process.env.ENABLE_SQL_LOGGING === 'true') {
        console.log('Created new project with ID:', result.rows[0].project_id);
    }

    return result.rows[0].project_id;
};

const updateProject = async (project_id, title, description, location, date, organization_Id) => {
    const query = `
    UPDATE project
    SET title = $1, description = $2, location = $3, date = $4, organization_id = $5
    WHERE project_id = $6
    RETURNING project_id;
  `;

    const queryParams = [title, description, location, date, organization_Id, project_id];
    const result = await db.query(query, queryParams);

    if (result.rows.length === 0) {
        throw new Error('Project not found');
    }

    if (process.env.ENABLE_SQL_LOGGING === 'true') {
        console.log('Updated project with ID:', project_id);
    }

    return result.rows[0].project_id;
};

const getProjectsByVolunteer = async (userId) => {
    const query = `
        SELECT
            u.user_id,
            u.name,
            p.project_id,
            p.title,
            p.description,
            p.date,
            p.location,
            p.organization_id,
            o.name AS organization_name
        FROM public.project p
            JOIN public.organization o
                ON p.organization_id = o.organization_id
            JOIN public.volunteer v
                ON p.project_id = v.project_id
            JOIN public.users u
                ON v.user_id = u.user_id
        WHERE u.user_id = $1;
        `;

    const queryParams = [userId];
    const result = await db.query(query, queryParams);

    return result.rows;
};

const isVolunteerAssignedToProject = async (userId, projectId) => {
    const query = `
        SELECT user_id, project_id
        FROM volunteer_project
        WHERE user_id = $1 AND project_id = $2;
    `;

    const queryParams = [userId, projectId];
    const result = await db.query(query, queryParams);

    return result.rows.length > 0;
};

export { getAllProjects, getProjectsByOrganizationId, getUpcomingProjects, getProjectDetails, createProject, updateProject, getProjectsByVolunteer, isVolunteerAssignedToProject };